// Blog categories and addresses. No server imports: client components use them too.

/** Categories of the blog: the URL segment and its name. A new one also goes into `blogRoute` and the sitemap. */
export const POST_CATEGORIES = { news: 'Новини', tips: 'Поради' } as const
export type PostCategory = keyof typeof POST_CATEGORIES
export const isPostCategory = (value: unknown): value is PostCategory =>
  typeof value === 'string' && Object.hasOwn(POST_CATEGORIES, value)

/** Public address of an article, with the trailing slash of next.config.js `trailingSlash`. */
export const postPath = (category: string, slug: string) => `/blog/${category}/${slug}/`
