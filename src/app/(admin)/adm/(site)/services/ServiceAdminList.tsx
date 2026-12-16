import { Badge, Text } from '@ovbi/cms/admin/ui'
import Link from 'next/link'

import type { Service_category } from '@/db/schema'
import { toPlainText } from '@/lib/sanitize'

/** Service pages to edit: the admin's own cards (OvBi CMS components), not the public ones. */
export function ServiceAdminList({ serviceCat }: { serviceCat?: Service_category[] }) {
  if (!serviceCat?.length) return <Text tone="muted">Послуг немає.</Text>
  return (
    <ul className="ovbi:grid ovbi:gap-4 ovbi:sm:grid-cols-2 ovbi:lg:grid-cols-3">
      {serviceCat.map((s) => (
        <li key={s.id}>
          <Link
            href={`/adm/services/${s.slug}/`}
            className="ovbi:flex ovbi:h-full ovbi:flex-col ovbi:items-start ovbi:gap-2 ovbi:rounded-ui ovbi:border ovbi:border-zinc-200 ovbi:bg-white ovbi:p-5 ovbi:hover:border-brand ovbi:focus-visible:outline-2 ovbi:focus-visible:outline-brand"
          >
            {s.category_ua ? <Badge tone="warning">{toPlainText(s.category_ua)}</Badge> : null}
            <h2 className="ovbi:font-semibold ovbi:text-zinc-900">{toPlainText(s.title)}</h2>
            <Text tone="muted">{toPlainText(s.short_text)}</Text>
          </Link>
        </li>
      ))}
    </ul>
  )
}
