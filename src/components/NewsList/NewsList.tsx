import { Suspense } from 'react'
import { cn } from '@/lib/utils'
import type { BlogPost } from '@/lib/_actions/blog'

import NewsCard from './NewsCard'
import SkeletonNews from '@/app/(site)/blog/components/LoadingTopNews'

interface Props {
  newsData: BlogPost[]
  maxLength?: number
}

export default function NewsList({ newsData, maxLength }: Props) {
  return (
    <ul
      className={cn('grid gap-6', {
        'grid-cols-1 md:grid-cols-2 lg:grid-cols-3': maxLength === 3,
      })}
    >
      {newsData?.slice(0, maxLength).map((data) => (
        <li key={data.id}>
          <Suspense fallback={<SkeletonNews />}>
            <NewsCard maxLength={maxLength} data={data} />
          </Suspense>
        </li>
      ))}
    </ul>
  )
}
