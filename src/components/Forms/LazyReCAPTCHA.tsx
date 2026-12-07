'use client'

import { forwardRef, useEffect, useRef, useState } from 'react'
import ReCAPTCHA, { ReCAPTCHAProps } from 'react-google-recaptcha'

// Size of the v2 "normal" checkbox widget; the placeholder reserves it to avoid layout shift.
const WIDGET_WIDTH = 304
const WIDGET_HEIGHT = 78

const TRIGGER_EVENTS = ['focusin', 'pointerdown', 'touchstart'] as const

type Props = Omit<ReCAPTCHAProps, 'sitekey'>

/**
 * reCAPTCHA v2 that loads Google's script (~350 kB) only when the user starts interacting
 * with the form: first focus, click or touch inside the nearest <form> (or the parent
 * element when the widget sits outside the form). Until then a same-sized placeholder is shown.
 */
const LazyReCAPTCHA = forwardRef<ReCAPTCHA, Props>(function LazyReCAPTCHA({ className = '', ...props }, ref) {
  const [active, setActive] = useState(false)
  const placeholderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (active) return
    const el = placeholderRef.current
    const scope = el?.closest('form') ?? el?.parentElement
    if (!scope) return

    const activate = () => setActive(true)
    TRIGGER_EVENTS.forEach((type) => scope.addEventListener(type, activate, { once: true, passive: true }))
    return () => TRIGGER_EVENTS.forEach((type) => scope.removeEventListener(type, activate))
  }, [active])

  if (active) {
    return <ReCAPTCHA ref={ref} sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_KEY!} className={className} {...props} />
  }

  return (
    <div
      ref={placeholderRef}
      aria-hidden="true"
      className={`max-w-full rounded-sm border border-gray-200 bg-gray-50 ${className}`}
      style={{ width: WIDGET_WIDTH, height: WIDGET_HEIGHT }}
    />
  )
})

export default LazyReCAPTCHA
