import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getPosts } from '@/lib/_actions/blog'
import NewsList from '@/components/NewsList/NewsList'
import { POST_CATEGORIES, type PostCategory } from '@/lib/validation/post'
import { CATEGORY_META } from '../meta'

// Own prototype only: `category` comes from the URL ('constructor' is not a category).
const isCategory = (category: string): category is PostCategory => Object.hasOwn(POST_CATEGORIES, category)

interface Props {
  params: Promise<{
    category: string
  }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category } = await props.params
  if (!isCategory(category)) return {}
  const { title, description } = CATEGORY_META[category]
  return { title, description, alternates: { canonical: `/blog/${category}/` } }
}

export default async function NewPage(props: Props) {
  const params = await props.params
  // An unknown category is a «not found» page (noindex), not an empty list answering 200.
  if (!isCategory(params.category)) notFound()
  const newsData = await getPosts({ category: params.category })

  return (
    <>
      <h1 className="sr-only">{CATEGORY_META[params.category].heading}</h1>
      <NewsList newsData={newsData} />
    </>
  )
}
