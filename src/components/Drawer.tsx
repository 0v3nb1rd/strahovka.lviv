'use client'

import { useEffect, useRef } from 'react'

import { Logo } from './Logo'
import Nav from './Nav'
import { BURGER_ID, DRAWER_ID, setDrawerOpen, useDrawerOpen } from './drawerState'

const Drawer = () => {
  const open = useDrawerOpen()
  const nav = useRef<HTMLElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (open) nav.current?.querySelector<HTMLElement>('a, button')?.focus()
    // Back to the burger after closing (Escape, overlay, a link), not lost on the hidden panel.
    else if (wasOpen.current) document.getElementById(BURGER_ID)?.focus()
    wasOpen.current = open
  }, [open])

  return (
    // Closed, the panel is only moved off-screen: `inert` keeps its links out of Tab order.
    <div className="drawer-side" inert={!open}>
      <label htmlFor={DRAWER_ID} className="drawer-overlay" aria-hidden="true"></label>
      <nav
        ref={nav}
        id={`${DRAWER_ID}-panel`}
        aria-label="Меню"
        className="menu w-80 overflow-y-auto bg-white p-4"
        onKeyDown={(e) => e.key === 'Escape' && setDrawerOpen(false)}
        onClick={(e) => (e.target as HTMLElement).closest('a') && setDrawerOpen(false)}
      >
        <Logo className="mx-auto mb-6" />

        <Nav className="flex flex-col gap-4 text-white" />

        {/*<PhoneList className="mx-auto my-6 mt-auto text-lg" />*/}
      </nav>
    </div>
  )
}

export default Drawer
