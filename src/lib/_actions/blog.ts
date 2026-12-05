import { and, desc, eq, gt, sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import { post, type Post } from '@/db/schema'
import { sanitizeRich } from '@/lib/sanitize'
import { updatedAtIfChanged } from './updated-at'
import { POST_CATEGORIES, type PostInput } from '@/lib/validation/post'

export type LikeAction = 'increment' | 'decrement'

// Everything the public site reads or counts is limited to published posts; drafts exist only in
// the admin (listPostsForAdmin, getPostById). A function, not a module constant: a prebuilt SQL
// condition would keep a column of a stale table object after hot reload in `next dev`.
const published = () => eq(post.status, 'published')

/**
 * Changes a post's like counter by ±1 without going below zero.
 * Returns the new count, or null if there is no post with this id.
 */
export async function changePostLikes(id: number, action: LikeAction): Promise<number | null> {
  const [updated] =
    action === 'increment'
      ? await db
          .update(post)
          .set({ like_count: sql`${post.like_count} + 1` })
          .where(and(eq(post.id, id), published()))
          .returning({ like_count: post.like_count })
      : await db
          .update(post)
          .set({ like_count: sql`${post.like_count} - 1` })
          .where(and(eq(post.id, id), published(), gt(post.like_count, 0)))
          .returning({ like_count: post.like_count })
  if (updated) return updated.like_count

  // Nothing updated: either no such post, or a decrement at zero.
  const [row] = await db
    .select({ like_count: post.like_count })
    .from(post)
    .where(and(eq(post.id, id), published()))
  return row ? row.like_count : null
}

/** Adds one view to a post. Returns the new count, or null if the post does not exist. */
export async function incrementPostViews(id: number): Promise<number | null> {
  const [updated] = await db
    .update(post)
    .set({ views: sql`${post.views} + 1` })
    .where(and(eq(post.id, id), published()))
    .returning({ views: post.views })
  return updated ? updated.views : null
}

/** Published posts (optionally of one category), newest first. */
export async function getPosts(opts: { category?: string; limit?: number } = {}): Promise<Post[]> {
  const q = db
    .select()
    .from(post)
    .where(opts.category ? and(published(), eq(post.category, opts.category)) : published())
    .orderBy(desc(post.created_at))
    .$dynamic()
  return opts.limit ? q.limit(opts.limit) : q
}

/** Most liked published posts. */
export async function getTopPosts(limit: number): Promise<Post[]> {
  return db.select().from(post).where(published()).orderBy(desc(post.like_count)).limit(limit)
}

/** A published post by slug, or null (missing or draft). */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  const [row] = await db
    .select()
    .from(post)
    .where(and(eq(post.slug, slug), published()))
    .limit(1)
  return row ?? null
}

/** Slugs and dates for sitemap.xml. */
export async function getPostSitemapEntries(category: string) {
  return db
    .select({ slug: post.slug, created_at: post.created_at, updated_at: post.updated_at })
    .from(post)
    .where(and(published(), eq(post.category, category)))
    .orderBy(desc(post.created_at))
}

// --- Admin (all statuses) ----------------------------------------------------------------------

export type AdminPostRow = Pick<Post, 'id' | 'title' | 'slug' | 'category' | 'status' | 'created_at'>

/** Every post for the admin list, drafts included, newest first. */
export async function listPostsForAdmin(): Promise<AdminPostRow[]> {
  return db
    .select({
      id: post.id,
      title: post.title,
      slug: post.slug,
      category: post.category,
      status: post.status,
      created_at: post.created_at,
    })
    .from(post)
    .orderBy(desc(post.created_at), desc(post.id))
}

/** A post of any status by id, or null. */
export async function getPostById(id: number): Promise<Post | null> {
  const [row] = await db.select().from(post).where(eq(post.id, id)).limit(1)
  return row ?? null
}

type WriteResult = { post: Post } | { notFound: true } | { conflict: true } | { error: unknown }

// Unique slug (`posts_slug_key`): Postgres 23505, possibly wrapped by Drizzle in `cause`.
const isUniqueViolation = (e: unknown): boolean => {
  const err = e as { code?: string; cause?: { code?: string } }
  return err?.code === '23505' || err?.cause?.code === '23505'
}

// Columns the editor writes. Everything else (id, author, counters, icon) is never taken from input.
const editableColumns = (v: PostInput) => ({
  title: v.title,
  title_ua: v.title,
  category: v.category,
  category_ua: POST_CATEGORIES[v.category],
  slug: v.slug,
  short_text: v.short_text,
  image_url: v.image_url || null,
  thumbnail_url: v.image_url || null,
  full_text: sanitizeRich(v.full_text),
  status: v.status,
})

export async function createPost(v: PostInput, authorId: number): Promise<WriteResult> {
  try {
    const [row] = await db
      .insert(post)
      .values({ ...editableColumns(v), author_id: authorId, like_count: 0, views: 0 })
      .returning()
    return row ? { post: row } : { error: new Error('insert returned no row') }
  } catch (error) {
    return isUniqueViolation(error) ? { conflict: true } : { error }
  }
}

export async function updatePost(id: number, v: PostInput): Promise<WriteResult> {
  try {
    // updated_at moves only when a field really changed; likes and views never touch it.
    const columns = editableColumns(v)
    const changed = (Object.keys(columns) as (keyof typeof columns)[]).map((k) => [post[k], columns[k]] as const)
    const [row] = await db
      .update(post)
      .set({ ...columns, updated_at: updatedAtIfChanged(changed, post.updated_at) })
      .where(eq(post.id, id))
      .returning()
    return row ? { post: row } : { notFound: true }
  } catch (error) {
    return isUniqueViolation(error) ? { conflict: true } : { error }
  }
}

/** Deletes a post for good (likes and views go with it). */
export async function deletePost(id: number): Promise<WriteResult> {
  try {
    const [row] = await db.delete(post).where(eq(post.id, id)).returning()
    return row ? { post: row } : { notFound: true }
  } catch (error) {
    return { error }
  }
}
