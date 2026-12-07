'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { mainRoute } from '@/routes'
import { cn } from '@/lib/utils'

interface NavProps {
  className?: string
}

const Nav: React.FC<NavProps> = ({ className, ...rest }) => {
  const pathname = usePathname()

  return (
    <ul className={className}>
      {mainRoute.map((link) => {
        const current = pathname?.includes(link.path)
        return (
          <li key={link.id}>
            <Link
              href={link.path}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'inline-flex h-12 w-full items-center justify-center rounded-xl bg-trueblue px-6 text-sm font-bold text-white uppercase transition-colors hover:bg-darkBlue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trueblue motion-reduce:transition-none xl:w-auto',
                current && 'ring-2 ring-trueblue ring-offset-2'
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default Nav
