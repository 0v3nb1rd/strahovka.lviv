-- OvBi CMS owns users, sessions, accounts and verifications (moved to schema "ovbi" by
-- `npx ovbi migrate --adopt`, before this migration) and the blog articles (copied into "ovbi" by
-- scripts/cms-import.mjs). Nothing changes here: the site's schema stops describing those tables.
-- "public"."posts" stays until the cleanup migration, which drops it.
SELECT 1;
