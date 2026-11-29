-- Drop the compatibility views 0002 created under the old table names. All deployments now use
-- the new names; the views hold no data (the tables behind them stay untouched).
DROP VIEW IF EXISTS "User";--> statement-breakpoint
DROP VIEW IF EXISTS "Post";--> statement-breakpoint
DROP VIEW IF EXISTS "Service";--> statement-breakpoint
DROP VIEW IF EXISTS "Service_category";--> statement-breakpoint
DROP VIEW IF EXISTS "Lead";--> statement-breakpoint
DROP VIEW IF EXISTS "session";--> statement-breakpoint
DROP VIEW IF EXISTS "account";--> statement-breakpoint
DROP VIEW IF EXISTS "verification";--> statement-breakpoint
DROP VIEW IF EXISTS "rate_limit";
