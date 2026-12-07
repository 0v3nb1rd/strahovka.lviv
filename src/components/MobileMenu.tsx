'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { MenuIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

// The panel's code (Base UI dialog, ~35 KB compressed) loads on the first tap, not with every page.
const MobileMenuPanel = dynamic(() => import('./MobileMenuPanel'), { ssr: false })

/** The mobile menu (below xl): the burger is in the HTML; the panel mounts once it is first opened. */
export default function MobileMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)
  return (
    <>
      <Button
        variant="ghost"
        size="icon-lg"
        className={className}
        aria-label="Відкрити меню"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setUsed(true)
          setOpen(true)
        }}
      >
        <MenuIcon className="size-6" />
      </Button>
      {used && <MobileMenuPanel open={open} onOpenChange={setOpen} />}
    </>
  )
}
