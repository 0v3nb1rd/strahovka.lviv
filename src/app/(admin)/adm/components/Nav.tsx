import Link from 'next/link'

import { ADMIN_SECTIONS, can } from '@/lib/auth/permissions'

// Only the sections the role can open; proxy.ts and the pages still enforce access themselves.
export function Nav({ role, ...props }: { role?: string | null; className?: string }) {
  const sections = ADMIN_SECTIONS.filter((s) => s.label && can(role, s.permissions))

  return (
    <ul {...props}>
      <li className="mb-4">
        <Link className="flex justify-center font-semibold" href="/adm">
          Адмінка
        </Link>
      </li>
      {sections.map((s) => (
        <li key={s.path}>
          <Link className="btn btn-primary w-full" href={s.path}>
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
