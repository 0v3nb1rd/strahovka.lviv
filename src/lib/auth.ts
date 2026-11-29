import { betterAuth, type BaseURLConfig } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { admin, lastLoginMethod } from 'better-auth/plugins'
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api'
import * as bcrypt from 'bcrypt'

import { db } from '@/lib/db'
import { account, rateLimit, ROLES, session, user, verification, type Role } from '@/db/schema'
import { ac, roles } from '@/lib/auth/permissions'
import { checkUserAdminAction, type UserAdminAction } from '@/lib/auth/user-admin-rules'
import { countActiveRoots, getUserRole } from '@/lib/users'
import { isMailConfigured, sendUserEmail } from '@/lib/mailer/mailer'
import { baseUrl } from '@/utils'

// Server-only Better Auth instance. Handler: app/api/auth/[...all]/route.ts; client: lib/auth-client.ts.

const isPreview = process.env.VERCEL_ENV === 'preview'

// Preview deployments answer on the branch URL and on the deployment URL, both changing per push.
// Elsewhere one fixed origin: production domain or localhost (see `baseUrl`).
function resolveBaseURL(): BaseURLConfig {
  if (!isPreview) return baseUrl
  const hosts = [process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL].filter((h): h is string => !!h)
  return { allowedHosts: hosts, fallback: hosts[0] ? `https://${hosts[0]}` : baseUrl, protocol: 'https' }
}

// Google requires the exact redirect URI, and Preview URLs change, so Preview signs in with a password
// only. The sign-in page reads `googleSignInEnabled` to hide the button.
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET
export const googleSignInEnabled = !isPreview && !!googleClientId && !!googleClientSecret

const MINUTE = 60
const DAY = 24 * 60 * MINUTE

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isRole = (role: unknown): role is Role => typeof role === 'string' && (ROLES as readonly string[]).includes(role)

// Target-side rules for the admin plugin's /admin/* endpoints (see user-admin-rules.ts). Requests
// without a target user (list-users) or without a session pass through: the plugin itself answers
// 401/403/404 for those.
const guardUserAdmin = createAuthMiddleware(async (ctx) => {
  if (!ctx.path.startsWith('/admin/')) return
  const body = isObject(ctx.body) ? ctx.body : {}
  // The target as the plugin reads it: `query.id` on get-user, `body.userId` everywhere else. A
  // present but malformed value (null, object, "abc") is rejected here: the plugin would coerce it.
  const query = isObject(ctx.query) ? ctx.query : {}
  const hasId = ctx.path === '/admin/get-user' ? 'id' in query : 'userId' in body
  if (!hasId) return
  const rawId = ctx.path === '/admin/get-user' ? query.id : body.userId
  if (!/^\d{1,9}$/.test(String(rawId))) throw new APIError('BAD_REQUEST', { message: 'Невірний id користувача' })
  const targetId = Number(rawId)

  const actorSession = await getSessionFromCtx(ctx, { disableCookieCache: true })
  if (!actorSession || !isRole(actorSession.user.role)) return
  const targetRole = await getUserRole(targetId)
  if (!targetRole) return

  const data = isObject(body.data) ? body.data : undefined
  let action: UserAdminAction = 'other'
  let newRole: unknown
  if (ctx.path === '/admin/set-role') [action, newRole] = ['set-role', body.role]
  else if (ctx.path === '/admin/update-user' && data && 'role' in data) [action, newRole] = ['set-role', data.role]
  else if (ctx.path === '/admin/ban-user') action = 'ban'

  const result = checkUserAdminAction({
    actor: { id: Number(actorSession.user.id), role: actorSession.user.role },
    target: { id: targetId, role: targetRole },
    action,
    newRole,
    rootCount: targetRole === 'root' ? await countActiveRoots() : 0,
  })
  if (!result.ok) throw new APIError(result.status === 403 ? 'FORBIDDEN' : 'BAD_REQUEST', { message: result.message })
})

export const auth = betterAuth({
  appName: 'Страхування Львів',
  baseURL: resolveBaseURL(),
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user, session, account, verification, rateLimit },
  }),
  advanced: {
    // Numeric ids from the existing `serial` columns (Post.author_id references User.id).
    database: { generateId: 'serial' },
    // next.config.js has `trailingSlash: true`: requests arrive as /api/auth/…/
    skipTrailingSlashes: true,
  },
  emailAndPassword: {
    enabled: true,
    // New users sign up through Google only; passwords exist for accounts created by the owner.
    disableSignUp: true,
    minPasswordLength: 12,
    // Existing hashes are bcrypt (NextAuth era); Better Auth's default would be scrypt.
    password: {
      hash: (password) => bcrypt.hash(password, 12),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
    resetPasswordTokenExpiresIn: 60 * MINUTE,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user: recipient, url }) => {
      // `url` is Better Auth's own /reset-password/<token> endpoint; it redirects to the page
      // passed as `redirectTo` with ?token=…
      if (process.env.NODE_ENV === 'development' && !isMailConfigured) {
        // Local dev without EMAIL/EMAIL_PASSWORD: print the link instead of failing silently.
        console.info(`[auth] Password reset link for ${recipient.email}: ${url}`)
        return
      }
      const subject = 'Відновлення пароля — strahovka.lviv.ua'
      const html =
        '<p>Ви (або хтось інший) попросили змінити пароль на сайті strahovka.lviv.ua.</p>' +
        `<p><a href="${url}">Встановити новий пароль</a> — посилання діє 1 годину.</p>` +
        '<p>Якщо це були не ви, просто проігноруйте цей лист: пароль не зміниться.</p>'
      return sendUserEmail(recipient.email, subject, html)
    },
  },
  socialProviders: googleSignInEnabled
    ? { google: { clientId: googleClientId!, clientSecret: googleClientSecret!, prompt: 'select_account' } }
    : {},
  account: {
    // Google confirms email ownership, so signing in with Google links to the existing account
    // with the same email (the owner's root account) instead of creating a new user.
    accountLinking: { enabled: true, trustedProviders: ['google'] },
    // Provider tokens are not used (no Google API calls), but Better Auth stores them in `account`:
    // encrypt them with BETTER_AUTH_SECRET. Rotating the secret makes stored tokens unreadable,
    // which is harmless here; plaintext rows written before this setting are still read as is.
    encryptOAuthTokens: true,
  },
  session: {
    expiresIn: 7 * DAY,
    updateAge: DAY,
    // Signed copy of the session in a cookie: fewer DB reads per page. Public pages and proxy.ts see
    // role changes and bans within maxAge; admin pages (requirePagePermission) and permission checks
    // before writes read the DB.
    cookieCache: { enabled: true, maxAge: 5 * MINUTE },
  },
  rateLimit: {
    // Serverless instances share no memory, hence the DB table.
    enabled: true,
    storage: 'database',
    window: MINUTE,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 5 * MINUTE, max: 5 },
      '/request-password-reset': { window: 15 * MINUTE, max: 3 },
      '/reset-password': { window: 15 * MINUTE, max: 5 },
    },
  },
  hooks: { before: guardUserAdmin },
  plugins: [
    admin({ ac, roles, defaultRole: 'user', adminRoles: ['root'] }),
    // `users.last_login_method` ('google' | 'email') for /adm/users. The plugin's own cookie (readable
    // by page scripts, 30 days) is only a sign-in page hint we do not use, so it is not set.
    lastLoginMethod({ storeInDatabase: true, beforeStoreCookie: () => false }),
  ],
  telemetry: { enabled: false },
})

export type Session = typeof auth.$Infer.Session
