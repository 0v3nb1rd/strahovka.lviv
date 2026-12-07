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
        // Hover is a faint ring, a pale form of the current section's full ring (as the blog side menu).
        return (
          <li key={link.id}>
            <Link
              href={link.path}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'inline-flex h-12 w-full items-center justify-center rounded-xl bg-trueblue px-6 text-sm font-bold text-white uppercase ring-trueblue/0 ring-offset-2 transition-[box-shadow] hover:ring-2 hover:ring-trueblue/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trueblue motion-reduce:transition-none xl:w-auto',
                current && 'ring-2 ring-trueblue hover:ring-trueblue'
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
