import { baseUrl, addTrailingSlash } from '@/utils'
import type { MetadataRoute } from 'next'
import { getPostSitemapEntries } from '@/lib/_actions/blog'
import { getServiceSitemapSlugs } from '@/lib/_actions/services'

const SITE_URL = baseUrl

// Rendered on request: revalidatePath('/sitemap.xml') does not refresh this metadata route, and a
// newly published or removed article must show up at once. One cheap query per crawler visit.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/blog', '/blog/news', '/blog/tips', '/services', '/cooperation', '/contacts']

  // No lastModified where the change date is unknown (static pages, services: no updated_at yet):
  // "today" on every request is false, and search engines stop trusting a sitemap's dates.
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${SITE_URL}${addTrailingSlash(path)}`,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }))

  // Fetch dynamic blog posts directly from database
  const blogNews = await getPostSitemapEntries('news')
  const blogNewsEntries = blogNews.map((p) => ({
    url: `${SITE_URL}${addTrailingSlash(`/blog/news/${p.slug}`)}`,
    lastModified: p.created_at ? new Date(p.created_at) : new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const blogTips = await getPostSitemapEntries('tips')
  const blogTipsEntries = blogTips.map((p) => ({
    url: `${SITE_URL}${addTrailingSlash(`/blog/tips/${p.slug}`)}`,
    lastModified: p.created_at ? new Date(p.created_at) : new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const services = await getServiceSitemapSlugs()
  if (services.error) throw services.error // a sitemap without the service pages must not be served
  const serviceEntries = (services.slugs ?? []).map((slug) => ({
    url: `${SITE_URL}${addTrailingSlash(`/services/${slug}`)}`,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  return [...staticEntries, ...serviceEntries, ...blogNewsEntries, ...blogTipsEntries]
}
