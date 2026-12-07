import { createAccessControl } from 'better-auth/plugins/access'
import { defaultStatements } from 'better-auth/plugins/admin/access'

import type { Role } from '@/db/schema'

// Permissions are checked by action, not by role name: `can(role, { lead: ['retry'] })`.
// No DB or server imports here, so `proxy.ts` and client components can use it too.
// `user`/`session` are the admin plugin's own resources (its /api/auth/admin/* endpoints).
const statement = {
  ...defaultStatements,
  lead: ['view', 'retry'],
  content: ['edit'],
  settings: ['manage'],
} as const

export const ac = createAccessControl(statement)

export const roles = {
  // Impersonation is not granted to anyone.
  root: ac.newRole({
    user: ['create', 'list', 'set-role', 'ban', 'delete', 'set-password', 'set-email', 'get', 'update'],
    session: ['list', 'revoke', 'delete'],
    lead: ['view', 'retry'],
    content: ['edit'],
    settings: ['manage'],
  }),
  // Users: list, change role, ban/unban (unban needs 'ban'). Which targets and roles are allowed
  // (not root, not self, never grant root) is checked in lib/auth/user-admin-rules.ts.
  admin: ac.newRole({
    user: ['list', 'set-role', 'ban'],
    lead: ['view', 'retry'],
    content: ['edit'],
  }),
  manager: ac.newRole({
    lead: ['view', 'retry'],
  }),
  user: ac.newRole({}),
} satisfies Record<Role, unknown>

export type Permissions = { [K in keyof typeof statement]?: Array<(typeof statement)[K][number]> }

const isRole = (role: unknown): role is Role => typeof role === 'string' && Object.hasOwn(roles, role)

/** True if the role has every listed permission. Unknown or missing role → false. */
export function can(role: unknown, permissions: Permissions): boolean {
  if (!isRole(role)) return false
  return roles[role].authorize(permissions).success
}

/** Roles that may open /adm at all (each page then checks its own permission). */
export const canEnterAdmin = (role: unknown) => can(role, { lead: ['view'] })

// Admin sections and the permission each needs. `proxy.ts` and the page guards use it, and the
// admin menu shows only the sections the role can open.
// `label: null` — protected but not in the menu.
export const ADMIN_SECTIONS: Array<{ path: string; label: string | null; permissions: Permissions }> = [
  { path: '/adm/blog', label: 'Статті', permissions: { content: ['edit'] } },
  { path: '/adm/news', label: null, permissions: { content: ['edit'] } },
  { path: '/adm/services', label: 'Послуги', permissions: { content: ['edit'] } },
  { path: '/adm/leads', label: 'Заявки', permissions: { lead: ['view'] } },
  { path: '/adm/users', label: 'Користувачі', permissions: { user: ['list'] } },
]

/** Permission needed for an /adm path; /adm itself and unknown subpaths need staff access. */
export function adminPathPermission(pathname: string): Permissions {
  const section = ADMIN_SECTIONS.find((s) => pathname === s.path || pathname.startsWith(`${s.path}/`))
  return section?.permissions ?? { lead: ['view'] }
}
