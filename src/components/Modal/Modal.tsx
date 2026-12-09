'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import type ReCAPTCHA from 'react-google-recaptcha'
import { useForm } from 'react-hook-form'
import type { InferType } from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import Filed from '../Forms/Filed'
import { newIdempotencyKey, sendContactForm, SendResult } from '@/lib/api'
import { FormStatus, Honeypot } from '../Forms/LeadFormParts'
import LazyReCAPTCHA from '../Forms/LazyReCAPTCHA'
import { orderSchema } from '@/lib/validation/schema'

// The schema is the source of truth: required fields stay required in the submitted data's type.
type ServiceFormValues = InferType<typeof orderSchema>

interface Props {
  open: boolean
  /** The service ordered: the dialog's heading and the lead's «послуга». */
  title?: string
  icon_url?: string
  onClose: () => void
}

/**
 * The order form for a service card. Base UI's dialog keeps focus inside, closes on Escape and the
 * backdrop, hides the page from screen readers and returns focus to the card's button.
 */
export default function Modal({ open, title, icon_url, onClose }: Props) {
  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>()
  const [result, setResult] = useState<SendResult | null>(null)

  const recaptchaRef = useRef<ReCAPTCHA>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const idempotencyKey = useRef('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    // Check a field when it is left, then as it is corrected; a submit with errors focuses the first one.
    mode: 'onTouched',
    resolver: yupResolver(orderSchema),
  })

  // Closing clears the captcha and the status message (state adjusted during render,
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (!open) {
      setCaptcha(null)
      setResult(null)
    }
  }

  useEffect(() => {
    // New key per opening: one opening = at most one stored lead.
    if (open) idempotencyKey.current = newIdempotencyKey()
    else recaptchaRef.current?.reset()
  }, [open])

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

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-6 sm:max-w-sm">
        <div className="mb-2 text-center">
          <div className="my-2 flex h-12 justify-center">
            {icon_url && <Image src={icon_url} alt="" width="48" height="48" />}
          </div>
          <DialogTitle className="mt-1 text-3xl leading-tight font-semibold text-gray-600">{title}</DialogTitle>
        </div>

        <form onSubmit={(event) => handleSubmit(onSubmit)(event)}>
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

          <Button type="submit" variant="secondary" size="cta" loading={loading} className="mt-8 w-full">
            Замовити
          </Button>
          <FormStatus result={result} className="mt-4 text-center" />
        </form>
      </DialogContent>
    </Dialog>
  )
}
