'use client'

import { useEffect } from 'react'

/**
 * While `dirty`, warns before losing edits: on closing or reloading the tab (`beforeunload`) and on
 * clicking a link inside the app (client navigation does not fire beforeunload). Links that open a
 * new tab, or clicks with a modifier key, are left alone.
 */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]')
      if (!link || link.getAttribute('target') === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
        return
      if (!window.confirm('Є незбережені зміни. Піти зі сторінки без збереження?')) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    window.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('click', onClick, true)
    }
  }, [dirty])
}
