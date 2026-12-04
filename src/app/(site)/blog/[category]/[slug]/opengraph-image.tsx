// Link preview image of an article: its title under the category («Новини», «Поради»).
import { getPostBySlug } from '@/lib/_actions/blog'
import { ogContentType, ogImage, ogSize, siteOgImage } from '@/lib/og'
import { toPlainText } from '@/lib/sanitize'
import { blogRoute } from '@/routes'

export const alt = 'Стаття Strahovka.lviv'
export const size = ogSize
export const contentType = ogContentType

export default async function Image({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params
  const data = await getPostBySlug(slug)
  // Same rule as the page: published and in this URL's category; otherwise the site's card.
  if (!data || data.category !== category) {
    return siteOgImage()
  }
  const label = blogRoute.find((r) => r.path === `/blog/${category}`)?.label
  return ogImage({ label, title: toPlainText(data.title) })
}
