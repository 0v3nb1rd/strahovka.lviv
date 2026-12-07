'use client'

import { Logo } from './Logo'
import Nav from './Nav'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'

/**
 * The menu panel itself (Base UI dialog): loaded on the first tap of the burger, so the dialog code is
 * not part of every page. Keeps focus inside, closes on Escape and the backdrop, hides the page from
 * screen readers and returns focus to the burger.
 */
export default function MobileMenuPanel({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-80 overflow-y-auto bg-white p-4">
        <SheetTitle className="sr-only">Меню</SheetTitle>
        {/* A link click closes it too (client navigation does not unmount the header). */}
        <nav aria-label="Меню" onClick={(e) => (e.target as HTMLElement).closest('a') && onOpenChange(false)}>
          <Logo className="mx-auto mb-6" />
          <Nav className="flex flex-col gap-4" />
        </nav>
      </SheetContent>
    </Sheet>
  )
}
