import { or, sql, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'

/**
 * `updated_at` for an UPDATE that writes `values`: now when at least one of them differs from the
 * row, otherwise the row keeps its date. A save without changes (e.g. pressed only to refresh the
 * static pages) must not show «Оновлено» or move the sitemap date. Compared in SQL, in the same
 * statement: no extra read, no race between two saves. `changedElsewhere`: the caller already
 * knows the page changed (e.g. its cards).
 */
export function updatedAtIfChanged(
  values: ReadonlyArray<readonly [column: PgColumn, value: unknown]>,
  updatedAt: PgColumn,
  changedElsewhere = false
): SQL {
  if (changedElsewhere) return sql`CURRENT_TIMESTAMP`
  const differs = or(...values.map(([column, value]) => sql`${column} is distinct from ${value}`))
  return sql`case when ${differs} then CURRENT_TIMESTAMP else ${updatedAt} end`
}
