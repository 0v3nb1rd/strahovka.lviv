'use client'

import React, { useEffect, useId, useRef, useState } from 'react'

import type ReCAPTCHA from 'react-google-recaptcha'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

import { Form } from '../legacy-ui'
import Badge from '@/components/Badge'
import Image from 'next/image'
import Button from '../legacy-ui/Button'
import Filed from '../Forms/Filed'
import { newIdempotencyKey, sendContactForm, SendResult } from '@/lib/api'
import { FormStatus, Honeypot } from '../Forms/LeadFormParts'
import LazyReCAPTCHA from '../Forms/LazyReCAPTCHA'
import { orderSchema } from '@/lib/validation/schema'

export interface ServiceFormValues {
  fullName?: string
  phone?: string
  message?: string
}
interface Props {
  checked?: boolean
  className?: string
  title?: string
  badge?: string
  icon_url?: string
  variant?: 'sm' | 'md' | 'lg'
  children?: React.ReactNode
  onClose?: () => void
}

// Candidates for Tab; those with tabindex=-1 (the honeypot) or not rendered are filtered out below.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'

const Modal = (props: Props) => {
  const { className, title, icon_url, variant, children, checked = false, onClose } = props

  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>()
  const [result, setResult] = useState<SendResult | null>(null)

  const firstInputRef = useRef<HTMLInputElement>(null)
  const recaptchaRef = useRef<ReCAPTCHA>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const idempotencyKey = useRef('')
  const dialogRef = useRef<HTMLDivElement>(null)
  // The element that had focus when the modal opened (the card's «Замовити» button).
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    // Check a field when it is left, then as it is corrected; a submit with errors focuses the first one.
    mode: 'onTouched',
    resolver: yupResolver<ServiceFormValues>(orderSchema),
  })

  useEffect(() => {
    if (firstInputRef.current) {
      firstInputRef.current.focus()
    }
  }, [])

  // Closing the modal clears the captcha and the status message (state adjusted during render,
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  const [prevChecked, setPrevChecked] = useState(checked)
  if (checked !== prevChecked) {
    setPrevChecked(checked)
    if (!checked) {
      setCaptcha(null)
      setResult(null)
    }
  }

  useEffect(() => {
    if (checked) {
      // New key per opening of the modal: one opening = at most one stored lead.
      idempotencyKey.current = newIdempotencyKey()
      // Keyboard and screen-reader users continue inside the modal, not on the page behind it.
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      // daisyUI transitions `visibility` too: right after opening the modal is still hidden and
      // ignores focus(), so wait until the transition has started.
      requestAnimationFrame(() => requestAnimationFrame(() => dialogRef.current?.focus()))
    } else {
      recaptchaRef.current?.reset()
      opener.current?.focus()
      opener.current = null
    }
  }, [checked])

  const onSubmit = async (data: ServiceFormValues) => {
    if (loading) return
    if (!captcha) {
      setResult({ ok: false, message: 'Підтвердіть, що ви не робот.' })
      return
    }

    setLoading(true)
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey()
    const res = await sendContactForm(
      'form_service',
      { ...data, title },
      { captcha, idempotencyKey: idempotencyKey.current, website: honeypotRef.current?.value }
    )
    setResult(res)
    setLoading(false)

    // reCAPTCHA tokens are single-use: reset the widget after every attempt.
    recaptchaRef.current?.reset()
    setCaptcha(null)
    if (res.ok) {
      reset()
      idempotencyKey.current = newIdempotencyKey()
    }
  }

  const handleClose = () => {
    onClose?.()
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  const handleBackdropKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      handleClose()
      return
    }
    if (e.key === 'Tab') keepFocusInside(e)
  }

  // Tab and Shift+Tab cycle through the modal's controls instead of leaving for the page behind it.
  // The list is read on every key press: the reCAPTCHA frame appears later, the button may be disabled.
  const keepFocusInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
      (el) => el.tabIndex >= 0 && el.getClientRects().length > 0
    )
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    // Focus on the dialog itself (right after opening) counts as before the first control.
    if (e.shiftKey && (active === first || active === dialogRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && (active === last || active === dialogRef.current)) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <input
        type="checkbox"
        checked={checked}
        id="modal-service"
        readOnly
        // State only (daisyUI shows the modal from it); the card buttons open it, Tab skips this.
        tabIndex={-1}
        aria-hidden="true"
        className={`modal-toggle ${className ? className : ''}`}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={handleBackdropClick}
        onKeyDown={handleBackdropKeyDown}
        className="modal cursor-pointer focus:outline-hidden"
      >
        <div className={`modal-box relative ${variant === 'sm' ? 'w-screen max-w-sm shadow-md' : ''}`}>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрити вікно"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-hidden focus:ring-2 focus:ring-gray-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          {children ? (
            children
          ) : (
            <>
              <div className="mb-6 text-center">
                <div className="my-2 flex h-12 justify-center">
                  {icon_url && <Image src={`${icon_url}`} alt="" width="48" height="48" />}
                </div>
                <p id={titleId} className="mt-1 text-3xl font-semibold text-gray-600">
                  {title}
                </p>
              </div>

              <Form onSubmit={(event) => handleSubmit(onSubmit)(event)}>
                <div className="flex flex-col gap-6">
                  <Filed register={register} errors={errors?.fullName} fieldName="fullName" label="Ім'я" required />
                  <Filed register={register} errors={errors?.phone} fieldName="phone" label="Телефон" required />
                  <Filed
                    register={register}
                    errors={errors?.message}
                    fieldName="message"
                    textarea
                    label="Ваше повідомлення"
                  />
                </div>
                <Honeypot ref={honeypotRef} />

                <LazyReCAPTCHA
                  size="normal"
                  className="mt-4"
                  onChange={setCaptcha}
                  onExpired={() => setCaptcha(null)}
                  ref={recaptchaRef}
                />

                <Button disabled={loading} className={`btn-secondary btn-block mt-8 ${loading ? 'loading' : ''}`}>
                  Замовити
                </Button>
                <FormStatus result={result} className="mt-4 text-center" />
              </Form>
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default Modal
