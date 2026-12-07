import Link from 'next/link'

import { absoluteUrl } from '@/lib/jsonld'
import { JsonLd } from './JsonLd'

export type Crumb = { name: string; path: string }

/**
 * The trail to this page and its BreadcrumbList markup, built from the same items. The last item is
 * the current page: plain text with aria-current, not a link.
 */
export default function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  return (
    <>
      <nav aria-label="Навігаційний ланцюжок" className={className}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
          {items.map((crumb, i) => {
            const isLast = i === items.length - 1
            return (
              // The current page takes the rest of the line and is cut with an ellipsis (a long title
              // must not wrap onto a line that starts with the separator).
              <li key={crumb.path} className={`flex items-center gap-2 ${isLast ? 'min-w-0 flex-1' : ''}`}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {isLast ? (
                  <span aria-current="page" className="truncate text-gray-800">
                    {crumb.name}
                  </span>
                ) : (
                  <Link
                    href={crumb.path}
                    className="rounded-sm hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {crumb.name}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((crumb, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: crumb.name,
            item: absoluteUrl(crumb.path),
          })),
        }}
      />
    </>
  )
}
