import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Post } from '@/db/schema'

import BlurImage from '../Blur-image'

import HeaderBlock from './HeaderBlock'
import FooterBlock from './FooterBlock'
import { postPath } from '@/lib/blog-url'

interface Props {
  data: Post
  maxLength?: number
}

/**
 * A card of the article list. The title is the link; its ::after covers the whole card, so a click
 * anywhere opens the article, while the like and share buttons sit above it (a button inside a
 * link is invalid HTML and confuses keyboards and screen readers).
 */
export default function NewsCard({ data, maxLength }: Props) {
  const href = postPath(data.category ?? '', data.slug)
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow delay-75 duration-100 focus-within:shadow-xl hover:shadow-xl">
      <div className="px-5 py-4">
        {maxLength === undefined && (
          <HeaderBlock date={data?.created_at} category={data?.category_ua} id={data?.id} views={data?.views} />
        )}

        <h2 className={`line-clamp-3 font-medium ${maxLength === 3 ? 'text-xl' : 'text-2xl'}`}>
          <Link
            href={href}
            className="after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {data?.title}
          </Link>
        </h2>
      </div>

      {data?.image_url && (
        <figure
          className={cn(' relative mt-auto w-full', {
            'h-[240px]': maxLength === 3,
            'h-[360px]': !maxLength,
          })}
        >
          <BlurImage
            src={`${data?.image_url}`}
            // Decorative here: the title right above names the article.
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </figure>
      )}

      {maxLength === undefined && <FooterBlock id={data?.id} likes={data?.like_count} path={href} title={data.title} />}
    </article>
  )
}
