-- Runs only after `ovbi migrate --adopt` (the CMS tables must exist): likes and views of CMS posts.
CREATE TABLE "post_stats" (
	"content_id" integer PRIMARY KEY NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"views" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "post_stats" ADD CONSTRAINT "post_stats_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "ovbi"."contents"("id") ON DELETE cascade ON UPDATE no action;
