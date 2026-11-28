// Roles allowed into the admin area. Imported by `proxy.ts`; kept free of DB imports so it stays cheap there.
export const ADMIN_ROLES = ['admin', 'dev'] as const

export const isAdminRole = (role: unknown): boolean =>
  typeof role === 'string' && (ADMIN_ROLES as readonly string[]).includes(role)
