import { toPlainText } from '@/lib/sanitize'
import { baseUrl } from '@/utils'

/** Public address of an article, with the trailing slash of next.config.js `trailingSlash`. */
export const postPath = (category: string, slug: string) => `/blog/${category}/${slug}/`

/**
 * Disqus thread of an article. The identifier is the post id, so the thread stays the same when
 * the address changes; the `post-` prefix keeps it apart from the single '1' thread every article
 * shared before.
 */
export const commentThread = (post: { id: number; category: string; slug: string; title: string }) => ({
  identifier: `post-${post.id}`,
  url: `${baseUrl}${postPath(post.category, post.slug)}`,
  title: toPlainText(post.title),
})
