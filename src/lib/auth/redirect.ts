import { canEnterAdmin } from '@/lib/auth/permissions'

/**
 * Where to send a user after sign-in. `next` comes from the query string, so only a path on this
 * site is accepted (no `//host`, `/\host` or absolute URLs: open redirect). /adm is for staff only.
 */
export function afterSignInPath(next: unknown, role: unknown): string {
  const staff = canEnterAdmin(role)
  const path = typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : null
  if (path && (staff || !/^\/adm(\/|$)/.test(path)) && !/^\/login(\/|$)/.test(path)) return path
  return staff ? '/adm/' : '/'
}
