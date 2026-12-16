import Link from 'next/link'

import BlurImage from '../Blur-image'
import { getTopPosts } from '@/lib/_actions/blog'
import { postPath } from '@/lib/blog-url'

interface Props {
  maxLength?: number
}

const RelatedPosts = async ({ maxLength }: Props) => {
  const newsData = await getTopPosts(3)

  return (
    <ul>
      {newsData?.slice(0, maxLength).map((data) => (
        <li key={data.id}>
          <Link
            href={postPath(data.category, data.slug)}
            className="group mt-4 flex items-center justify-between gap-2"
          >
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-neutral-700">
                {data.categoryName}
              </span>
              <h3 className="line-clamp-2 text-sm font-semibold transition group-hover:text-primary group-hover:underline">
                {data?.title}
              </h3>
            </div>
            {data.cover && (
              <figure className="relative h-14 w-10 overflow-hidden rounded-lg transition  group-hover:shadow-sm">
                <BlurImage src={data.cover.url} alt={data?.title} fill sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw' className="object-cover" />
              </figure>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default RelatedPosts
