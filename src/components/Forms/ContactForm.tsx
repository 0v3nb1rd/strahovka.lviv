'use client'

import { useState, useRef } from 'react'

import type ReCAPTCHA from 'react-google-recaptcha'
import { useForm } from 'react-hook-form'
import type { InferType } from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

import { Button } from '@/components/ui/button'
import Filed from './Filed'
import { contactSchema } from '@/lib/validation/schema'
import { newIdempotencyKey, sendContactForm, SendResult } from '@/lib/api'
import { FormStatus, Honeypot } from './LeadFormParts'
import LazyReCAPTCHA from './LazyReCAPTCHA'

// The schema is the source of truth: required fields stay required in the submitted data's type.
type FormValues = InferType<typeof contactSchema>

export default function ContactForm({ className, ...rest }: { className?: string }) {
  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>()
  const [result, setResult] = useState<SendResult | null>(null)

  const recaptchaRef = useRef<ReCAPTCHA>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  // Lazily created on the client (crypto.randomUUID is not used during SSR).
  const idempotencyKey = useRef('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    // Check a field when it is left, then as it is corrected; a submit with errors focuses the first one.
    mode: 'onTouched',
    resolver: yupResolver(contactSchema),
  })

  const onSubmit = async (data: FormValues) => {
    if (loading) return
    if (!captcha) {
      setResult({ ok: false, message: 'Підтвердіть, що ви не робот.' })
      return
    }

    setLoading(true)
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey()
    const res = await sendContactForm('form_contacts', data, {
      captcha,
      idempotencyKey: idempotencyKey.current,
      website: honeypotRef.current?.value,
    })
    setResult(res)
    setLoading(false)

    // reCAPTCHA tokens are single-use: reset the widget after every attempt.
    recaptchaRef.current?.reset()
    setCaptcha(null)
    if (res.ok) {
      reset()
      idempotencyKey.current = ''
    }
  }
  return (
    <form onSubmit={(event) => handleSubmit(onSubmit)(event)} className={className}>
      <div className="flex flex-col gap-6">
        <Filed register={register} errors={errors?.fullName} fieldName="fullName" label="Ваше ім'я" required />
        {/* A phone, an email or both: one is enough (contactSchema). */}
        <Filed register={register} errors={errors?.phone} fieldName="phone" label="Телефон" />
        <Filed register={register} inputType="email" errors={errors?.email} fieldName="email" label="Email" />
        <p className="-mt-3 mb-4 px-2 text-xs text-gray-500">
          Достатньо телефону або email — залиште те, що вам зручніше, можна обидва.
        </p>
        <Filed
          register={register}
          errors={errors?.message}
          fieldName="message"
          textarea
          label="Ваше повідомлення"
          required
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

      <Button type="submit" variant="secondary" size="cta" loading={loading} className="mt-8 w-64">
        Надіслати звернення
      </Button>
      <FormStatus result={result} className="mt-4" />
    </form>
  )
}
