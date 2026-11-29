import { ROLES, type Role } from '@/db/schema'

// Who may change whom through the admin plugin's /admin/* endpoints. The plugin checks only the
// actor's own permissions; these rules add the target side. Called from `hooks.before` in
// lib/auth.ts, so they hold for every caller, not just the /adm/users page.

export type UserAdminAction = 'set-role' | 'ban' | 'other'
export type RuleResult = { ok: true } | { ok: false; status: 400 | 403; message: string }

const deny = (status: 400 | 403, message: string): RuleResult => ({ ok: false, status, message })

export function checkUserAdminAction(input: {
  actor: { id: number; role: Role }
  target: { id: number; role: Role }
  action: UserAdminAction
  /** Raw `role` from the request body (set-role) or `data.role` (update-user). */
  newRole?: unknown
  rootCount: number
}): RuleResult {
  const { actor, target, action, newRole, rootCount } = input

  if (action === 'set-role' && !(typeof newRole === 'string' && (ROLES as readonly string[]).includes(newRole))) {
    return deny(400, 'Невідома роль')
  }
  if (actor.role !== 'root' && target.role === 'root') return deny(403, 'Лише root може змінювати root')
  if (actor.role !== 'root' && newRole === 'root') return deny(403, 'Лише root може призначити роль root')
  if (target.id === actor.id && action !== 'other') return deny(400, 'Не можна змінити роль чи заблокувати себе')

  const removesRoot = action === 'ban' || (action === 'set-role' && newRole !== 'root')
  if (target.role === 'root' && rootCount <= 1 && removesRoot) return deny(400, 'Це останній root')

  return { ok: true }
}
