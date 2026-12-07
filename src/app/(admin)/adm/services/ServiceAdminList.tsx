import Link from 'next/link'

import type { Service_category } from '@/db/schema'
import { toPlainText } from '@/lib/sanitize'

/** Service pages to edit. The admin's own list (daisyUI), not the public cards (shadcn/ui). */
export function ServiceAdminList({ serviceCat }: { serviceCat?: Service_category[] }) {
  if (!serviceCat?.length) return <p className="text-sm text-gray-600">Послуг немає.</p>
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {serviceCat.map((s) => (
        <li key={s.id}>
          <Link
            href={`/adm/services/${s.slug}/`}
            className="card bg-base-100 h-full shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
          >
            <div className="card-body">
              <span className="badge badge-secondary">{toPlainText(s.category_ua)}</span>
              <h2 className="card-title">{toPlainText(s.title)}</h2>
              <p className="text-sm text-gray-600">{toPlainText(s.short_text)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
