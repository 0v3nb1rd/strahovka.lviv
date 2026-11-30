import type { Metadata } from 'next'

import { getPosts } from '@/lib/_actions/blog'
import NewsList from '@/components/NewsList/NewsList'
import { BLOG_META } from './meta'

export const metadata: Metadata = { ...BLOG_META, alternates: { canonical: '/blog/' } }

export default async function NewsPage() {
  const newsData = await getPosts()
  return <NewsList newsData={newsData} />
}
