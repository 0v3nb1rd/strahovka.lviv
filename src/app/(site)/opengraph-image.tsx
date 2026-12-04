// Link preview image for every page of the site that has no image of its own.
import { ogContentType, ogSize, siteOgImage } from '@/lib/og'

export const alt = 'Strahovka.lviv — страхування у Львові: автоцивілка, Зелена карта, КАСКО'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return siteOgImage()
}
