import { cn } from '@/lib/utils'
import { Loader2Icon } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Завантаження"
      className={cn('size-4 animate-spin motion-reduce:[animation-play-state:paused]', className)}
      {...props}
    />
  )
}

export { Spinner }
