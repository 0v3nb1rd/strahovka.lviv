import { baseUrl, addTrailingSlash } from '@/utils'
import type { MetadataRoute } from 'next'
import { getPostSitemapEntries } from '@/lib/_actions/blog'
import { getServiceSitemapEntries } from '@/lib/_actions/services'

const SITE_URL = baseUrl

// Rendered on request: revalidatePath('/sitemap.xml') does not refresh this metadata route, and a
// newly published or removed article must show up at once. One cheap query per crawler visit.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/blog', '/blog/news', '/blog/tips', '/services', '/cooperation', '/contacts']

  // lastModified only where the change date is known (articles, services: updated_at, migration
  // 0006); static pages have none — "today" on every request is false, and search engines stop
  // trusting a sitemap's dates.
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${SITE_URL}${addTrailingSlash(path)}`,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }))

  // Published articles from the CMS (those marked noindex are left out).
  const blogEntries = (await getPostSitemapEntries()).map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: p.lastModified,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const services = await getServiceSitemapEntries()
  if (services.error) throw services.error // a sitemap without the service pages must not be served
  const serviceEntries = (services.entries ?? []).map(({ slug, updated_at }) => ({
    url: `${SITE_URL}${addTrailingSlash(`/services/${slug}`)}`,
    ...(updated_at ? { lastModified: updated_at } : {}),
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  return [...staticEntries, ...serviceEntries, ...blogEntries]
}
