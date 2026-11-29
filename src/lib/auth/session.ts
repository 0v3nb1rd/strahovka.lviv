// Server only: imports the auth instance (DB, bcrypt). Client components use lib/auth-client.ts.
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { auth } from '@/lib/auth'
import { can, canEnterAdmin, type Permissions } from '@/lib/auth/permissions'

/**
 * Current session in Server Components. `fresh` skips the cookie cache and reads the DB, so a role
 * change or ban made a moment ago is already seen (use it before writes).
 */
export async function getSession({ fresh = false } = {}) {
  return fresh ? getFreshSession() : readSession(false)
}

const readSession = async (fresh: boolean) =>
  auth.api.getSession({
    headers: await headers(),
    query: fresh ? { disableCookieCache: true } : undefined,
  })

// One DB read per request: the admin layout and the page both ask for the fresh session.
const getFreshSession = cache(() => readSession(true))

/**
 * Guard for admin pages; `proxy.ts` checks the same, this is the second line. No session → sign-in
 * page (back to `path` afterwards); a non-staff user → home page; staff without this
 * permission (a manager on a content page) → the admin start page.
 * Reads the DB, not the cookie cache: a banned or demoted user loses the admin pages at once, not
 * after the cache's 5 minutes (`proxy.ts` still uses the cache and lets them through until then).
 */
export async function requirePagePermission(permissions: Permissions, path: string) {
  const session = await getSession({ fresh: true })
  if (!session) redirect(`/login/?next=${encodeURIComponent(path)}`)
  if (!canEnterAdmin(session.user.role)) redirect('/')
  if (!can(session.user.role, permissions)) redirect('/adm/')
  return session
}

/**
 * Guard for admin Route Handlers. Reads the session from the DB (not the cookie cache): a revoked
 * role or ban stops writes immediately. Returns the user, or a 401/403 response to return as is.
 */
export async function requirePermission(
  request: Request,
  permissions: Permissions
): Promise<{ user: NonNullable<Awaited<ReturnType<typeof getSession>>>['user'] } | { response: Response }> {
  const session = await auth.api.getSession({ headers: request.headers, query: { disableCookieCache: true } })
  if (!session) return { response: Response.json({ error: 'Unauthorized' }, { status: 401 }) }
  if (!can(session.user.role, permissions)) return { response: Response.json({ error: 'Forbidden' }, { status: 403 }) }
  return { user: session.user }
}
