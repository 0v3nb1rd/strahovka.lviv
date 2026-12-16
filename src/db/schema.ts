// Drizzle schema. Tables were created by Prisma and introspected with `drizzle-kit pull`
// (27.11.2026); migration 0002 renamed every table, column, enum, index and constraint to
// lowercase snake_case (plural table names: `user` is a reserved word in PostgreSQL).
// TS keys stay as they were (`title_ua`, `idempotencyKey`): DB names are set explicitly.
// Use the SQL-like API only (select/insert/update…), not `db.query…`: the relational API is
// rewritten in drizzle-orm 1.0, so relations are intentionally not defined here.
import {
  bigint,
  boolean,
  check,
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

// Better Auth tables and columns (src/lib/auth.ts). TS keys are the field names Better Auth uses,
// DB columns are snake_case; new timestamps are timestamptz.
const authTs = { precision: 3, mode: 'date', withTimezone: true } as const

/** Roles stored in users.role; permissions per role are in src/lib/auth/permissions.ts. */
export const ROLES = ['root', 'admin', 'manager', 'user'] as const
export type Role = (typeof ROLES)[number]

// Public pages show only published posts; drafts are visible in the admin only.
export const POST_STATUSES = ['draft', 'published'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

export const user = pgTable(
  'users',
  {
    id: serial().primaryKey().notNull(),
    email: text().notNull(),
    name: text().notNull(),
    role: text().$type<Role>().default('user').notNull(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    image: text(),
    createdAt: timestamp('created_at', authTs).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', authTs)
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    // admin plugin
    banned: boolean().default(false),
    banReason: text('ban_reason'),
    banExpires: timestamp('ban_expires', authTs),
    // lastLoginMethod plugin: 'google' | 'email' (password); null until the next sign-in
    lastLoginMethod: text('last_login_method'),
  },
  (table) => [
    uniqueIndex('users_email_key').using('btree', table.email.asc().nullsLast().op('text_ops')),
    check('users_role_check', sql`${table.role} IN ('root', 'admin', 'manager', 'user')`),
  ]
)

export const session = pgTable(
  'sessions',
  {
    id: serial().primaryKey(),
    token: text().notNull().unique(),
    userId: integer('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', authTs).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', authTs).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', authTs)
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    // admin plugin (impersonation is not granted to any role)
    impersonatedBy: integer('impersonated_by'),
  },
  (table) => [index('sessions_user_id_idx').on(table.userId)]
)

export const account = pgTable(
  'accounts',
  {
    id: serial().primaryKey(),
    // Provider's user id; for 'credential' it is the User id.
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: integer('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', authTs),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', authTs),
    scope: text(),
    // bcrypt hash for 'credential' accounts
    password: text(),
    createdAt: timestamp('created_at', authTs).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', authTs)
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('accounts_user_id_idx').on(table.userId),
    uniqueIndex('accounts_provider_account_key').on(table.providerId, table.accountId),
  ]
)

export const verification = pgTable(
  'verifications',
  {
    id: serial().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp('expires_at', authTs).notNull(),
    createdAt: timestamp('created_at', authTs).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', authTs)
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)]
)

// Rate limit counters (rateLimit.storage 'database': serverless instances share no memory).
export const rateLimit = pgTable('rate_limits', {
  id: serial().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
})

export const post = pgTable(
  'posts',
  {
    id: serial().primaryKey().notNull(),
    title: text().notNull(),
    title_ua: text(),
    category: text(),
    category_ua: text(),
    short_text: text(),
    full_text: text(),
    icon_url: text(),
    thumbnail_url: text(),
    image_url: text(),
    slug: text().notNull(),
    like_count: integer().notNull(),
    views: integer().notNull(),
    created_at: timestamp(ts).default(sql`CURRENT_TIMESTAMP`),
    // Last edit of the content in the admin (not likes or views); sitemap lastmod. Migration 0006.
    updated_at: timestamp(ts).default(sql`CURRENT_TIMESTAMP`),
    author_id: integer().notNull(),
    status: text().$type<PostStatus>().default('published').notNull(),
  },
  (table) => [
    check('posts_status_check', sql`${table.status} IN ('draft', 'published')`),
    uniqueIndex('posts_slug_key').using('btree', table.slug.asc().nullsLast().op('text_ops')),
    foreignKey({
      columns: [table.author_id],
      foreignColumns: [user.id],
      name: 'posts_author_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
  ]
)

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
export type User = typeof user.$inferSelect
export type Post = typeof post.$inferSelect
export type Lead = typeof lead.$inferSelect
export type LeadStatus = (typeof leadStatus.enumValues)[number]
export type LeadType = (typeof leadType.enumValues)[number]
