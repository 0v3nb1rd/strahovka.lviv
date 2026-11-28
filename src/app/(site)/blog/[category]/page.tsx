import { getPosts } from '@/lib/_actions/blog'
import NewsList from '@/components/NewsList/NewsList'

interface Props {
  params: Promise<{
    category: string
  }>
}

export default async function NewPage(props: Props) {
  const params = await props.params
  const newsData = await getPosts({ category: params.category })

  return <NewsList newsData={newsData} />
}
