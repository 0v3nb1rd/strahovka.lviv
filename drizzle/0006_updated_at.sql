ALTER TABLE "posts" ADD COLUMN "updated_at" timestamp (3) DEFAULT CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE "service_categories" ADD COLUMN "updated_at" timestamp (3) DEFAULT CURRENT_TIMESTAMP;--> statement-breakpoint
-- Existing rows: not "edited at migration time" but last known change = creation date.
UPDATE "posts" SET "updated_at" = "created_at" WHERE "created_at" IS NOT NULL;--> statement-breakpoint
UPDATE "service_categories" SET "updated_at" = "created_at" WHERE "created_at" IS NOT NULL;
