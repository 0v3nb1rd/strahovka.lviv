import type { Metadata } from 'next'

import { getPosts } from '@/lib/_actions/blog'
import NewsList from '@/components/NewsList/NewsList'
import { BLOG_META } from './meta'

const { heading, ...meta } = BLOG_META

export const metadata: Metadata = { ...meta, alternates: { canonical: '/blog/' } }

export default async function NewsPage() {
  const newsData = await getPosts()
  return (
    <>
      <h1 className="sr-only">{heading}</h1>
      <NewsList newsData={newsData} />
    </>
  )
}
