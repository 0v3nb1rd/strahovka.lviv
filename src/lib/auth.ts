import { betterAuth, type BaseURLConfig } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { admin } from 'better-auth/plugins'
import * as bcrypt from 'bcrypt'

import { db } from '@/lib/db'
import { account, rateLimit, session, user, verification } from '@/db/schema'
import { ac, roles } from '@/lib/auth/permissions'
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
    // Signed copy of the session in a cookie: fewer DB reads per page. Role changes and bans reach
    // pages that read the cache within maxAge; permission checks before writes bypass it.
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
  plugins: [admin({ ac, roles, defaultRole: 'user', adminRoles: ['root'] })],
  telemetry: { enabled: false },
})

export type Session = typeof auth.$Infer.Session
