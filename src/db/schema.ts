// Drizzle schema. Tables were created by Prisma and introspected with `drizzle-kit pull`
// (27.11.2026); migration 0002 renamed every table, column, enum, index and constraint to
// lowercase snake_case (plural table names: `user` is a reserved word in PostgreSQL).
// TS keys stay as they were (`title_ua`, `idempotencyKey`): DB names are set explicitly.
// Use the SQL-like API only (select/insert/update…), not `db.query…`: the relational API is
// rewritten in drizzle-orm 1.0, so relations are intentionally not defined here.
import {
  bigint,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// Prisma stored UTC in `timestamp(3)` without time zone; mode 'date' reads it back as UTC Date.
const ts = { precision: 3, mode: 'date' } as const

export const leadStatus = pgEnum('lead_status', ['new', 'delivered', 'failed'])
export const leadType = pgEnum('lead_type', ['service', 'contacts', 'subscribe'])

export const serviceCategory = pgTable(
  'service_categories',
  {
    id: serial().primaryKey().notNull(),
    title: text().notNull(),
    title_ua: text(),
    category: text(),
    category_ua: text(),
    short_text: text(),
    full_text: text(),
    slug: text().notNull(),
    icon_url: text(),
    thumbnail_url: text(),
    image_url: text(),
    created_at: timestamp(ts).default(sql`CURRENT_TIMESTAMP`),
    // Last edit in the admin (page fields or its order cards); sitemap lastmod. Migration 0006.
    updated_at: timestamp(ts).default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex('service_categories_slug_key').using('btree', table.slug.asc().nullsLast().op('text_ops'))]
)

export const service = pgTable(
  'services',
  {
    id: serial().primaryKey().notNull(),
    title: text().notNull(),
    title_ua: text(),
    short_text: text(),
    full_text: text(),
    icon_url: text(),
    thumbnail_url: text(),
    image_url: text(),
    slug: text().notNull(),
    services_category_id: integer().notNull(),
    created_at: timestamp(ts).default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex('services_slug_key').using('btree', table.slug.asc().nullsLast().op('text_ops')),
    foreignKey({
      columns: [table.services_category_id],
      foreignColumns: [serviceCategory.id],
      name: 'services_services_category_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
  ]
)

// Users, sessions and blog articles belong to OvBi CMS (schema `ovbi`, `@ovbi/cms/schema`); `posts`
// stays in the database until the cleanup migration, unused.

// The site's own rate limits (lib/rate-limit.ts: likes, views, /api/mailer); keys `site:<kind>:<hash>`.
// The table was Better Auth's before OvBi CMS (which keeps its own in `ovbi.rate_limits`).
export const rateLimit = pgTable('rate_limits', {
  id: serial().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
})

export const lead = pgTable(
  'leads',
  {
    id: serial().primaryKey().notNull(),
    type: leadType().notNull(),
    payload: jsonb().notNull(),
    source: text(),
    env: text().notNull(),
    status: leadStatus().default('new').notNull(),
    telegramDeliveredAt: timestamp('telegram_delivered_at', ts),
    emailDeliveredAt: timestamp('email_delivered_at', ts),
    attempts: integer().default(0).notNull(),
    lastError: text('last_error'),
    idempotencyKey: text('idempotency_key').notNull(),
    createdAt: timestamp('created_at', ts)
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    // Prisma set this on the client (@updatedAt); the DB has no default or trigger for it.
    updatedAt: timestamp('updated_at', ts)
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex('leads_idempotency_key_key').using('btree', table.idempotencyKey.asc().nullsLast().op('text_ops')),
    index('leads_status_created_at_idx').using(
      'btree',
      table.status.asc().nullsLast().op('timestamp_ops'),
      table.createdAt.asc().nullsLast().op('timestamp_ops')
    ),
  ]
)

// Likes and views of blog posts once they live in the CMS (`ovbi.contents`, same ids as `posts`).
// Counters change on every visit, so they stay in a site table: a view does not touch the CMS row,
// its `updated_at` or the CMS cache. The foreign key to `ovbi.contents` (on delete cascade) is
// added in the migration's SQL: that table belongs to the CMS, not to this schema.
export const postStats = pgTable('post_stats', {
  contentId: integer('content_id').primaryKey().notNull(),
  likeCount: integer('like_count').default(0).notNull(),
  views: integer().default(0).notNull(),
})

// Row types, named like the Prisma models the components already import.
export type Service_category = typeof serviceCategory.$inferSelect
export type Service = typeof service.$inferSelect
/** What a service card shows (getRelatedService selects only these: the rows go to a client component). */
export type ServiceCard = Pick<Service, 'id' | 'title_ua' | 'short_text' | 'icon_url'>
export type Lead = typeof lead.$inferSelect
export type LeadStatus = (typeof leadStatus.enumValues)[number]
export type LeadType = (typeof leadType.enumValues)[number]
