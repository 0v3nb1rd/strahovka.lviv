'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/** Resolves after the window `load` event and the next idle period of the main thread. */
function afterLoadAndIdle(callback: () => void): () => void {
  let cancelled = false
  let idleId: number | undefined
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const scheduleIdle = () => {
    if (cancelled) return
    // requestIdleCallback is missing in older Safari: fall back to a short timeout.
    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(callback, { timeout: 3000 })
    else timeoutId = setTimeout(callback, 1500)
  }

  if (document.readyState === 'complete') scheduleIdle()
  else window.addEventListener('load', scheduleIdle, { once: true })

  return () => {
    cancelled = true
    window.removeEventListener('load', scheduleIdle)
    if (idleId !== undefined) window.cancelIdleCallback(idleId)
    if (timeoutId !== undefined) clearTimeout(timeoutId)
  }
}

interface Props {
  children: ReactNode
  /** How far before the viewport the content should start loading. */
  rootMargin?: string
  /** Also wait for the page `load` event and an idle main thread (for heavy third-party widgets). */
  whenIdle?: boolean
  /** Shown until the children mount; without it an empty, hidden box is rendered. */
  placeholder?: ReactNode
  /** Placeholder classes: reserve roughly the expected height to limit layout shift. */
  placeholderClassName?: string
}

/**
 * Renders children only when the placeholder approaches the viewport.
 * Pair it with next/dynamic so the component's code and third-party scripts load on demand.
 */
export default function LazyMount({
  children,
  rootMargin = '400px',
  whenIdle = false,
  placeholder,
  placeholderClassName = '',
}: Props) {
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(!whenIdle)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      // The site scrolls inside `.drawer-content`, not the window: rootMargin only extends
      // the root, so observe against the nearest scrollable ancestor.
      { root: scrollParent(el), rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin, visible])

  useEffect(() => {
    if (!visible || ready) return
    return afterLoadAndIdle(() => setReady(true))
  }, [visible, ready])

  if (visible && ready) return <>{children}</>
  return (
    <div ref={ref} aria-hidden={placeholder ? undefined : true} className={placeholderClassName}>
      {placeholder}
    </div>
  )
}
