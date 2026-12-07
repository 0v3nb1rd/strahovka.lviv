import { cn } from '@/lib/utils'

/**
 * A horizontal rule between sections, optionally with an icon or a word in the middle (as daisyUI's
 * `divider` did). The lines are decoration; a word in the middle («або») stays readable.
 */
export default function SectionDivider({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('my-4 flex items-center gap-4', className)}>
      <span aria-hidden="true" className="h-px flex-1 bg-black/10" />
      {children && (
        <>
          <span className="shrink-0">{children}</span>
          <span aria-hidden="true" className="h-px flex-1 bg-black/10" />
        </>
      )}
    </div>
  )
}
