import { badgeVariants } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface BadgeProps {
  variant?: 'primary' | 'secondary'
  size?: 'md' | 'lg'
  className?: string
  children: React.ReactNode
}

/** The badge's classes, for an element that is not a plain span (e.g. HTML from the database). */
export function badgeClassName({ variant = 'primary', size = 'lg', className }: Omit<BadgeProps, 'children'> = {}) {
  return cn(
    badgeVariants({ variant: variant === 'primary' ? 'default' : 'secondary' }),
    'font-normal',
    size === 'lg' ? 'h-6 px-3 text-base' : 'h-5 px-2.5 text-sm',
    variant === 'secondary' && 'text-yellow-800',
    className
  )
}

/**
 * The site's label (section names, categories): shadcn's badge in the brand colours. Primary is
 * white on the darker blue (5.02:1; the yellow text it had read 2.15:1), secondary brown on yellow.
 */
export default function Badge({ children, ...props }: BadgeProps) {
  return <span className={badgeClassName(props)}>{children}</span>
}
