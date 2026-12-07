'use client'

import { usePathname } from 'next/navigation'

import Link from 'next/link'
import { InfoIcon, HouseIcon, NewspaperIcon } from 'lucide-react'

import { blogRoute } from '@/routes'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Aside({ className, ...rest }: { className?: string }) {
  const pathname = usePathname()

  return (
    <aside className={`sticky top-22 h-full ${className}`}>
      <ul className="mb-6 flex flex-wrap gap-2 lg:flex-col">
        <li>
          <Link
            href="/blog"
            aria-current={pathname === '/blog/' ? 'page' : undefined}
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'lg' }),
              'h-12 w-full justify-start gap-2 px-4 text-base',
              pathname === '/blog/' && 'bg-white shadow-xs'
            )}
          >
            <HouseIcon size={24} />
            Усі статті
          </Link>
        </li>

        {blogRoute.map((route: any) => (
          <li key={route.id}>
            <Link
              href={route.path}
              aria-current={pathname?.includes(route.path) ? 'page' : undefined}
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'lg' }),
                'h-12 w-full justify-start gap-2 px-4 text-base',
                pathname?.includes(route.path) && 'bg-white shadow-xs'
              )}
            >
              {<route.icon size={24} />}
              {route.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
