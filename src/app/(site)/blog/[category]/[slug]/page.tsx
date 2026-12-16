import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getPostBySlug, type BlogArticle } from '@/lib/_actions/blog'
import { cms } from '@/lib/cms'
import { sanitizeRich, toPlainText } from '@/lib/sanitize'
import { postPath } from '@/lib/blog-url'
import { absoluteUrl, organization } from '@/lib/jsonld'
import { isoDay } from '@/lib/dates'
import { blogRoute } from '@/routes'
import BlurImage from '@/components/Blur-image'
import UpdatedDate from '@/components/UpdatedDate'
import Breadcrumbs from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import ContactForm from '@/components/Forms/ContactForm'
import { FooterBlock, HeaderBlock } from '@/components/NewsList'

interface Props {
  params: Promise<{
    category: string
    slug: string
  }>
}

// A published article of this category, or null (missing, draft, or the URL's category is wrong).
const loadPost = (params: Awaited<Props['params']>) => getPostBySlug(params.category, params.slug)

// Meta description and the markup's `description`: the SEO text, the excerpt, or the start of the article.
const postDescription = (data: BlogArticle) =>
  data.seoDescription || toPlainText(data.excerpt) || toPlainText(data.content).slice(0, 160)

// NewsArticle / Article markup from the fields the page shows. The agency is author and publisher:
// the articles are the agency's, not a staff member's.
function articleJsonLd(data: BlogArticle) {
  return {
    '@context': 'https://schema.org',
    '@type': data.schemaType ?? (data.category === 'news' ? 'NewsArticle' : 'Article'),
    headline: toPlainText(data.title),
    description: postDescription(data),
    image: data.cover ? absoluteUrl(data.cover.url) : undefined,
    datePublished: data.publishedAt?.toISOString(),
    dateModified: data.updatedAt.toISOString(),
    author: organization,
    publisher: organization,
    mainEntityOfPage: absoluteUrl(postPath(data.category, data.slug)),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await loadPost(await props.params)
  if (!data) return {}
  return {
    title: `${toPlainText(data.seoTitle || data.title)} | Strahovka.lviv`,
    description: postDescription(data),
    // Relative to metadataBase (site layout); trailing slash as in next.config.js `trailingSlash`.
    alternates: { canonical: data.canonicalUrl || postPath(data.category, data.slug) },
    ...(data.noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function NewPage(props: Props) {
  const params = await props.params
  const data = await loadPost(params)
  // The blog layout streams (<Suspense>), so this answers 200 with the not-found page and a noindex
  // meta tag (Next.js behaviour), not an HTTP 404; search engines drop the URL either way.
  if (!data) {
    // An address changed in the admin keeps working: the CMS stored a redirect from the old one.
    const moved = await cms.redirects.find(postPath(params.category, params.slug))
    if (moved) (moved.status === 301 || moved.status === 308 ? permanentRedirect : redirect)(moved.toPath)
    notFound()
  }

  const path = postPath(data.category, data.slug)
  const categoryLabel = blogRoute.find((r) => r.path === `/blog/${data.category}`)?.label ?? data.categoryName

  return (
    <div className="flex flex-col">
      <JsonLd data={articleJsonLd(data)} />
      <Breadcrumbs
        className="mb-3 px-2"
        items={[
          { name: 'Головна', path: '/' },
          { name: 'Блог', path: '/blog/' },
          { name: categoryLabel, path: `/blog/${data.category}/` },
          { name: toPlainText(data.title), path },
        ]}
      />
      <div className="relative mb-6 flex h-full flex-col overflow-hidden rounded-2xl bg-white">
        <div className="px-5 py-4">
          <HeaderBlock date={data.publishedAt} category={data.categoryName} id={data.id} views={data.views} isFullPage />

          {/* The page heading; same classes as the former <h2>, so it looks the same. */}
          <h1 className="line-clamp-3 text-2xl font-medium">{data.title}</h1>
          {/* Only after a real edit: the publication date is already in the header above. */}
          {(!data.publishedAt || isoDay(data.updatedAt) !== isoDay(data.publishedAt)) && (
            <UpdatedDate date={data.updatedAt} className="mt-2" />
          )}
        </div>

        {data.cover && (
          <figure className="relative mt-auto h-[360px] w-full">
            <BlurImage
              src={data.cover.url}
              // Illustration only: the article title is the <h1> right above it.
              alt=""
              fill
              // The page's LCP image (Next 16: `priority` is deprecated).
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
            />
          </figure>
        )}

        <div className="description px-5 py-4">
          <div id="content" className="content" dangerouslySetInnerHTML={{ __html: sanitizeRich(data.content) }} />
        </div>

        <FooterBlock id={data.id} likes={data.likes} path={path} title={toPlainText(data.title)} />
      </div>

      {/* Instead of comments: a reader's question becomes a lead (Telegram + email, with this page's
          address), through the same form and checks as /contacts/. */}
      <section aria-labelledby="article-question" className="mb-6 rounded-2xl bg-white p-5">
        <h2 id="article-question" className="text-lg font-bold">
          Маєте питання щодо цієї статті?
        </h2>
        <p className="mb-6 mt-1 text-sm text-gray-600">Напишіть нам — відповімо телефоном або поштою.</p>
        <ContactForm />
      </section>
    </div>
  )
}
