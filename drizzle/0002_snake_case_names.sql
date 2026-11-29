-- Rename everything Prisma (PascalCase tables, camelCase "Lead" columns) and Better Auth (singular
-- tables) created to lowercase snake_case with plural table names ("user" is reserved in
-- PostgreSQL). Nothing is dropped except Prisma's migration history.
-- The old names stay readable and writable through compatibility views (simple views are
-- auto-updatable, ON CONFLICT and column defaults go to the base table), so the deployment that
-- still uses them keeps working until the new code is live. Migration 0003 drops the views.

-- Prisma's migration history: not used by the app or by drizzle-kit since 28.11.2026.
DROP TABLE IF EXISTS "_prisma_migrations";--> statement-breakpoint

-- Tables
ALTER TABLE "User" RENAME TO "users";--> statement-breakpoint
ALTER TABLE "Post" RENAME TO "posts";--> statement-breakpoint
ALTER TABLE "Service" RENAME TO "services";--> statement-breakpoint
ALTER TABLE "Service_category" RENAME TO "service_categories";--> statement-breakpoint
ALTER TABLE "Lead" RENAME TO "leads";--> statement-breakpoint
ALTER TABLE "session" RENAME TO "sessions";--> statement-breakpoint
ALTER TABLE "account" RENAME TO "accounts";--> statement-breakpoint
ALTER TABLE "verification" RENAME TO "verifications";--> statement-breakpoint
ALTER TABLE "rate_limit" RENAME TO "rate_limits";--> statement-breakpoint

-- Columns (only "Lead" had camelCase ones)
ALTER TABLE "leads" RENAME COLUMN "telegramDeliveredAt" TO "telegram_delivered_at";--> statement-breakpoint
ALTER TABLE "leads" RENAME COLUMN "emailDeliveredAt" TO "email_delivered_at";--> statement-breakpoint
ALTER TABLE "leads" RENAME COLUMN "lastError" TO "last_error";--> statement-breakpoint
ALTER TABLE "leads" RENAME COLUMN "idempotencyKey" TO "idempotency_key";--> statement-breakpoint
ALTER TABLE "leads" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "leads" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint

-- Enums
ALTER TYPE "LeadStatus" RENAME TO "lead_status";--> statement-breakpoint
ALTER TYPE "LeadType" RENAME TO "lead_type";--> statement-breakpoint

-- Sequences behind the serial ids (column defaults reference them by OID, not by name)
ALTER SEQUENCE "User_id_seq" RENAME TO "users_id_seq";--> statement-breakpoint
ALTER SEQUENCE "Post_id_seq" RENAME TO "posts_id_seq";--> statement-breakpoint
ALTER SEQUENCE "Service_id_seq" RENAME TO "services_id_seq";--> statement-breakpoint
ALTER SEQUENCE "Service_category_id_seq" RENAME TO "service_categories_id_seq";--> statement-breakpoint
ALTER SEQUENCE "Lead_id_seq" RENAME TO "leads_id_seq";--> statement-breakpoint
ALTER SEQUENCE "session_id_seq" RENAME TO "sessions_id_seq";--> statement-breakpoint
ALTER SEQUENCE "account_id_seq" RENAME TO "accounts_id_seq";--> statement-breakpoint
ALTER SEQUENCE "verification_id_seq" RENAME TO "verifications_id_seq";--> statement-breakpoint
ALTER SEQUENCE "rate_limit_id_seq" RENAME TO "rate_limits_id_seq";--> statement-breakpoint

-- Constraints (renaming a primary key or unique constraint also renames its index)
ALTER TABLE "users" RENAME CONSTRAINT "User_pkey" TO "users_pkey";--> statement-breakpoint
ALTER TABLE "posts" RENAME CONSTRAINT "Post_pkey" TO "posts_pkey";--> statement-breakpoint
ALTER TABLE "services" RENAME CONSTRAINT "Service_pkey" TO "services_pkey";--> statement-breakpoint
ALTER TABLE "service_categories" RENAME CONSTRAINT "Service_category_pkey" TO "service_categories_pkey";--> statement-breakpoint
ALTER TABLE "leads" RENAME CONSTRAINT "Lead_pkey" TO "leads_pkey";--> statement-breakpoint
ALTER TABLE "sessions" RENAME CONSTRAINT "session_pkey" TO "sessions_pkey";--> statement-breakpoint
ALTER TABLE "accounts" RENAME CONSTRAINT "account_pkey" TO "accounts_pkey";--> statement-breakpoint
ALTER TABLE "verifications" RENAME CONSTRAINT "verification_pkey" TO "verifications_pkey";--> statement-breakpoint
ALTER TABLE "rate_limits" RENAME CONSTRAINT "rate_limit_pkey" TO "rate_limits_pkey";--> statement-breakpoint
ALTER TABLE "users" RENAME CONSTRAINT "User_role_check" TO "users_role_check";--> statement-breakpoint
ALTER TABLE "posts" RENAME CONSTRAINT "Post_author_id_fkey" TO "posts_author_id_fkey";--> statement-breakpoint
ALTER TABLE "services" RENAME CONSTRAINT "Service_services_category_id_fkey" TO "services_services_category_id_fkey";--> statement-breakpoint
ALTER TABLE "sessions" RENAME CONSTRAINT "session_user_id_User_id_fk" TO "sessions_user_id_users_id_fk";--> statement-breakpoint
ALTER TABLE "accounts" RENAME CONSTRAINT "account_user_id_User_id_fk" TO "accounts_user_id_users_id_fk";--> statement-breakpoint
ALTER TABLE "sessions" RENAME CONSTRAINT "session_token_unique" TO "sessions_token_unique";--> statement-breakpoint
ALTER TABLE "rate_limits" RENAME CONSTRAINT "rate_limit_key_unique" TO "rate_limits_key_unique";--> statement-breakpoint

-- Indexes
ALTER INDEX "User_email_key" RENAME TO "users_email_key";--> statement-breakpoint
ALTER INDEX "Post_slug_key" RENAME TO "posts_slug_key";--> statement-breakpoint
ALTER INDEX "Service_slug_key" RENAME TO "services_slug_key";--> statement-breakpoint
ALTER INDEX "Service_category_slug_key" RENAME TO "service_categories_slug_key";--> statement-breakpoint
ALTER INDEX "Lead_idempotencyKey_key" RENAME TO "leads_idempotency_key_key";--> statement-breakpoint
ALTER INDEX "Lead_status_createdAt_idx" RENAME TO "leads_status_created_at_idx";--> statement-breakpoint
ALTER INDEX "session_user_id_idx" RENAME TO "sessions_user_id_idx";--> statement-breakpoint
ALTER INDEX "account_user_id_idx" RENAME TO "accounts_user_id_idx";--> statement-breakpoint
ALTER INDEX "account_provider_account_key" RENAME TO "accounts_provider_account_key";--> statement-breakpoint
ALTER INDEX "verification_identifier_idx" RENAME TO "verifications_identifier_idx";--> statement-breakpoint

-- Compatibility views under the old names (dropped by 0003)
CREATE VIEW "User" AS SELECT * FROM "users";--> statement-breakpoint
CREATE VIEW "Post" AS SELECT * FROM "posts";--> statement-breakpoint
CREATE VIEW "Service" AS SELECT * FROM "services";--> statement-breakpoint
CREATE VIEW "Service_category" AS SELECT * FROM "service_categories";--> statement-breakpoint
CREATE VIEW "session" AS SELECT * FROM "sessions";--> statement-breakpoint
CREATE VIEW "account" AS SELECT * FROM "accounts";--> statement-breakpoint
CREATE VIEW "verification" AS SELECT * FROM "verifications";--> statement-breakpoint
CREATE VIEW "rate_limit" AS SELECT * FROM "rate_limits";--> statement-breakpoint
CREATE VIEW "Lead" AS SELECT
  "id", "type", "payload", "source", "env", "status",
  "telegram_delivered_at" AS "telegramDeliveredAt",
  "email_delivered_at" AS "emailDeliveredAt",
  "attempts",
  "last_error" AS "lastError",
  "idempotency_key" AS "idempotencyKey",
  "created_at" AS "createdAt",
  "updated_at" AS "updatedAt"
FROM "leads";
