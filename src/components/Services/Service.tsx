import type { Service_category } from '@/db/schema'
import Image, { StaticImageData } from 'next/image'
import Link from 'next/link'

import { sanitizeInline } from '@/lib/sanitize'

interface Props {
  service: Service_category
  isAdm?: boolean
}

export default function Service({ service, isAdm = false }: Props) {
  return (
    <Link
      // The same card lists services on the site and in the admin, where it opens the editor.
      href={isAdm ? `/adm/services/${service.slug}/` : `/services/${service.slug}/`}
      className="flex h-full flex-col gap-14 rounded-2xl bg-white px-8 py-10 shadow-md transition-all delay-75 duration-100 hover:shadow-xl motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
    >
      <div className="title mx-auto max-w-2xl">
        <div className="flex flex-col items-center">
          <span className="badge-secondary badge badge-lg mb-3">{service.category_ua}</span>
          {/* One h1 per page (the list's own heading); each category is a section of it. */}
          <h2
            className="mb-2 max-w-2xl text-center text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl lg:leading-tight"
            dangerouslySetInnerHTML={{ __html: sanitizeInline(service?.title) }}
          />
          <p className="text-center text-base font-semibold text-black/60 sm:text-lg">{service.short_text}</p>
        </div>
      </div>

      <div className="relative mt-auto h-[240px] overflow-hidden rounded-2xl">
        <Image
          className="object-contain"
          src={service.thumbnail_url as string}
          fill
          sizes="(max-width: 768px) 100vw,
              (max-width: 1200px) 50vw,
              33vw"
          alt=""
        />
      </div>
    </Link>
  )
}
