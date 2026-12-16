import type { PublicContent, PublicListItem } from '@ovbi/cms/server'
import { contents, contentTranslations } from '@ovbi/cms/schema'
import { and, eq, gt, inArray, sql } from 'drizzle-orm'

import { postStats } from '@/db/schema'
import { isPostCategory, type PostCategory } from '@/lib/blog-url'
import { cms } from '@/lib/cms'
import { db } from '@/lib/db'

// Blog articles live in OvBi CMS (type `post`, language `uk`, category = URL segment `news` | `tips`);
// read through `cms.content.*`, which sees only published articles and is cached (the admin refreshes
// it on save). Likes and views are the site's own counters in `post_stats`.

const TYPE = 'post'
const LOCALE = 'uk'

export type LikeAction = 'increment' | 'decrement'

/** An article as the list cards, the aside and the sitemap show it. */
export interface BlogPost {
  id: number
  slug: string
  title: string
  excerpt: string | null
  category: PostCategory
  categoryName: string
  cover: { url: string; width: number | null; height: number | null; alt: string } | null
  publishedAt: Date | null
  updatedAt: Date
  likes: number
  views: number
}

/** The article page: the card fields plus the text and SEO fields. */
export interface BlogArticle extends BlogPost {
  content: string
  schemaType: string | null
  seoTitle: string | null
  seoDescription: string | null
  noindex: boolean
  canonicalUrl: string | null
}

type Stats = Map<number, { likes: number; views: number }>

async function statsFor(ids: number[]): Promise<Stats> {
  if (!ids.length) return new Map()
  const rows = await db
    .select({ id: postStats.contentId, likes: postStats.likeCount, views: postStats.views })
    .from(postStats)
    .where(inArray(postStats.contentId, ids))
  return new Map(rows.map((r) => [r.id, { likes: r.likes, views: r.views }]))
}

// Articles outside the blog's categories have no page: they are left out everywhere.
function toPost(item: PublicListItem | PublicContent, stats: Stats): BlogPost | null {
  const category = item.category?.slug
  if (!isPostCategory(category)) return null
  const counters = stats.get(item.id) ?? { likes: 0, views: 0 }
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    category,
    categoryName: item.category!.name,
    cover: item.cover?.url
      ? { url: item.cover.url, width: item.cover.width, height: item.cover.height, alt: item.cover.alt ?? '' }
      : null,
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
    updatedAt: new Date(item.updatedAt),
    ...counters,
  }
}

/** Every published article (optionally of one category), newest first. */
async function listAll(category?: PostCategory, limit?: number): Promise<Array<PublicListItem>> {
  const items: PublicListItem[] = []
  let cursor: string | undefined
  do {
    const page = await cms.content.list({
      type: TYPE,
      locale: LOCALE,
      ...(category ? { category } : {}),
      limit: Math.min(limit ? limit - items.length : 50, 50),
      ...(cursor ? { cursor } : {}),
    })
    items.push(...page.items)
    cursor = page.nextCursor ?? undefined
  } while (cursor && (!limit || items.length < limit))
  return items
}

/** Published articles (optionally of one category), newest first. */
export async function getPosts(opts: { category?: PostCategory; limit?: number } = {}): Promise<BlogPost[]> {
  const items = await listAll(opts.category, opts.limit)
  const stats = await statsFor(items.map((i) => i.id))
  return items.map((i) => toPost(i, stats)).filter((p): p is BlogPost => p !== null)
}

/** Most liked published articles; ties go to the more viewed, then the newer one (list order). */
export async function getTopPosts(limit: number): Promise<BlogPost[]> {
  const posts = await getPosts()
  return posts.sort((a, b) => b.likes - a.likes || b.views - a.views).slice(0, limit)
}

/** A published article by address, or null (missing, draft, or another category than the URL). */
export async function getPostBySlug(category: string, slug: string): Promise<BlogArticle | null> {
  const item = await cms.content.get({ type: TYPE, locale: LOCALE, slug })
  if (!item || item.category?.slug !== category) return null
  const post = toPost(item, await statsFor([item.id]))
  if (!post) return null
  return {
    ...post,
    content: item.content ?? '',
    schemaType: item.schemaType,
    seoTitle: item.seoTitle,
    seoDescription: item.seoDescription,
    noindex: item.noindex,
    canonicalUrl: item.canonicalUrl,
  }
}

/** Addresses and dates for sitemap.xml (articles marked noindex are left out). */
export async function getPostSitemapEntries(): Promise<Array<{ path: string; lastModified: Date }>> {
  const entries = await cms.content.sitemap({ types: [TYPE] })
  return entries
    .filter((e) => e.locale === LOCALE && isPostCategory(e.category))
    .map((e) => ({ path: `/blog/${e.category}/${e.slug}/`, lastModified: new Date(e.updatedAt) }))
}

// A published article of the blog with this id (counters only change for those).
async function isPublished(id: number): Promise<boolean> {
  const [row] = await db
    .select({ id: contents.id })
    .from(contents)
    .innerJoin(contentTranslations, eq(contentTranslations.contentId, contents.id))
    .where(
      and(
        eq(contents.id, id),
        eq(contents.type, TYPE),
        eq(contentTranslations.locale, LOCALE),
        eq(contentTranslations.status, 'published')
      )
    )
    .limit(1)
  return row !== undefined
}

/**
 * Changes an article's like counter by ±1 without going below zero (atomically in SQL).
 * Returns the new count, or null if there is no published article with this id.
 */
export async function changePostLikes(id: number, action: LikeAction): Promise<number | null> {
  if (!(await isPublished(id))) return null
  if (action === 'increment') {
    const [row] = await db
      .insert(postStats)
      .values({ contentId: id, likeCount: 1 })
      .onConflictDoUpdate({ target: postStats.contentId, set: { likeCount: sql`${postStats.likeCount} + 1` } })
      .returning({ likes: postStats.likeCount })
    return row ? row.likes : null
  }
  const [updated] = await db
    .update(postStats)
    .set({ likeCount: sql`${postStats.likeCount} - 1` })
    .where(and(eq(postStats.contentId, id), gt(postStats.likeCount, 0)))
    .returning({ likes: postStats.likeCount })
  if (updated) return updated.likes
  // Nothing changed: already at zero, or no counters yet.
  const [row] = await db.select({ likes: postStats.likeCount }).from(postStats).where(eq(postStats.contentId, id))
  return row?.likes ?? 0
}

/** Adds one view to an article. Returns the new count, or null if there is no published article with this id. */
export async function incrementPostViews(id: number): Promise<number | null> {
  if (!(await isPublished(id))) return null
  const [row] = await db
    .insert(postStats)
    .values({ contentId: id, views: 1 })
    .onConflictDoUpdate({ target: postStats.contentId, set: { views: sql`${postStats.views} + 1` } })
    .returning({ views: postStats.views })
  return row ? row.views : null
}
