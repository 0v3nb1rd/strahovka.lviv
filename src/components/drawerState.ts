'use client'

import { useSyncExternalStore } from 'react'

// The mobile menu is a daisyUI drawer driven by the checkbox #drawer-menu (site layout). The
// checkbox stays the source of truth (its overlay label closes the menu without JS); the burger
// button and the drawer read and set it through these helpers.

export const DRAWER_ID = 'drawer-menu'
export const BURGER_ID = 'drawer-burger'

const toggle = () => document.getElementById(DRAWER_ID) as HTMLInputElement | null

function subscribe(onChange: () => void) {
  const el = toggle()
  el?.addEventListener('change', onChange)
  return () => el?.removeEventListener('change', onChange)
}

export const useDrawerOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => toggle()?.checked ?? false,
    () => false
  )

export function setDrawerOpen(open: boolean) {
  const el = toggle()
  if (!el || el.checked === open) return
  el.checked = open
  el.dispatchEvent(new Event('change', { bubbles: true }))
}
