// Link preview image of a service page: the service's name under its category badge.
import { getServiceCatBySlug } from '@/lib/_actions/services'
import { ogContentType, ogImage, ogSize, siteOgImage } from '@/lib/og'
import { toPlainText } from '@/lib/sanitize'

export const alt = 'Послуга Strahovka.lviv'
export const size = ogSize
export const contentType = ogContentType

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { serviceCat } = await getServiceCatBySlug(slug)
  // A missing service gets the site's card: the page itself is a «not found» page with noindex.
  if (!serviceCat) return siteOgImage()
  return ogImage({
    label: toPlainText(serviceCat.category_ua) || 'Послуга',
    title: toPlainText(serviceCat.title),
  })
}
