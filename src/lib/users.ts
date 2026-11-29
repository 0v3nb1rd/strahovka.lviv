import { and, count, eq, sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import { account, user, type Role } from '@/db/schema'

// Data layer for users. Sign-in, sessions and admin mutations go through Better Auth (lib/auth.ts);
// these are the reads the admin rules and the /adm/users page need.

/** Role of a user, or undefined if there is no user with this id. */
export async function getUserRole(id: number): Promise<Role | undefined> {
  const [row] = await db.select({ role: user.role }).from(user).where(eq(user.id, id))
  return row?.role
}

/** Roots that can still sign in (a banned root cannot manage anyone). */
export async function countActiveRoots(): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(user)
    .where(and(eq(user.role, 'root'), sql`${user.banned} IS NOT TRUE`)) // banned is nullable
  return row?.n ?? 0
}

export type UserRow = {
  id: number
  name: string
  email: string
  role: Role
  banned: boolean
  lastLoginMethod: string | null
  createdAt: Date
  /** `accounts.provider_id` of each sign-in method: 'credential' (password), 'google'. */
  providers: string[]
}

/** All users for /adm/users, oldest first, with their sign-in methods. */
export async function listUsers(): Promise<UserRow[]> {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      lastLoginMethod: user.lastLoginMethod,
      createdAt: user.createdAt,
      providers: sql<
        string[]
      >`coalesce(array_agg(distinct ${account.providerId}) filter (where ${account.providerId} is not null), '{}')`,
    })
    .from(user)
    .leftJoin(account, eq(account.userId, user.id))
    .groupBy(user.id)
    .orderBy(user.id)
  return rows.map((r) => ({ ...r, banned: r.banned === true }))
}
