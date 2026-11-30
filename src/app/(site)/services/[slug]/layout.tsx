import type { Metadata } from 'next'

import { getServiceCatBySlug } from '@/lib/_actions/services'
import { toPlainText } from '@/lib/sanitize'

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> }

export async function generateMetadata(props: Omit<Props, 'children'>): Promise<Metadata> {
  const { slug } = await props.params
  const { serviceCat } = await getServiceCatBySlug(slug)
  if (!serviceCat) return {}

  const title = toPlainText(serviceCat.title)
  const description = toPlainText(serviceCat.short_text)
  return {
    title: title ? `${title} | Strahovka.lviv` : undefined,
    description: description || undefined,
    // Relative to metadataBase (site layout); trailing slash as in next.config.js `trailingSlash`.
    alternates: { canonical: `/services/${serviceCat.slug}/` },
  }
}

export default function ServiceLayout({ children }: Props) {
  return <>{children}</>
}
