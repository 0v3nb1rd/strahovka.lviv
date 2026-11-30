import type { Metadata } from 'next'

import { getPosts } from '@/lib/_actions/blog'
import NewsList from '@/components/NewsList/NewsList'
import { POST_CATEGORIES, type PostCategory } from '@/lib/validation/post'
import { CATEGORY_META } from '../meta'

interface Props {
  params: Promise<{
    category: string
  }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category } = await props.params
  // Own prototype only: `category` comes from the URL ('constructor' is not a category).
  if (!Object.hasOwn(POST_CATEGORIES, category)) return {}
  return { ...CATEGORY_META[category as PostCategory], alternates: { canonical: `/blog/${category}/` } }
}

export default async function NewPage(props: Props) {
  const params = await props.params
  const newsData = await getPosts({ category: params.category })

  return <NewsList newsData={newsData} />
}
