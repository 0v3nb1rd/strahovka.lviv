'use client'

import { useState, useRef } from 'react'

import type ReCAPTCHA from 'react-google-recaptcha'
import { useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

import { Form, Button } from '../UI'
import Filed from './Filed'
import { contactSchema, REPLY_OPTIONS, type Reply } from '@/lib/validation/schema'
import { newIdempotencyKey, sendContactForm, SendResult } from '@/lib/api'
import { FormStatus, Honeypot } from './LeadFormParts'
import LazyReCAPTCHA from './LazyReCAPTCHA'

type FormValues = {
  fullName?: string
  reply: Reply
  phone?: string
  email?: string
  message?: string
}

const REPLY_LABELS: Record<Reply, string> = { phone: 'Зателефонувати мені', email: 'Відповісти поштою' }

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
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { reply: 'phone' },
    // The contact field that is not shown is dropped from the values: only the chosen one is sent.
    shouldUnregister: true,
    shouldFocusError: false, // see focusFirstError
    // Check a field when it is left, then as it is corrected; a submit with errors focuses the first one.
    mode: 'onTouched',
    resolver: yupResolver<FormValues>(contactSchema),
  })

  const reply = useWatch({ control, name: 'reply' })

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
    <Form
      onSubmit={(event) => {
        const form = event.currentTarget
        // First invalid field in page order: react-hook-form would take registration order, and the
        // email field registers last when «Відповісти поштою» is picked.
        const focusFirstError = () =>
          requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
        return handleSubmit(onSubmit, focusFirstError)(event)
      }}
      className={className}
    >
      <div className="flex flex-col gap-6">
        <Filed register={register} errors={errors?.fullName} fieldName="fullName" label="Ваше ім'я" required />
        <fieldset>
          <legend className="mb-2 px-2 text-sm text-gray-500">Як вам відповісти?</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2 px-2">
            {REPLY_OPTIONS.map((option) => (
              <label key={option} className="flex cursor-pointer items-center gap-2 text-gray-900">
                <input type="radio" value={option} className="radio-primary radio radio-sm" {...register('reply')} />
                {REPLY_LABELS[option]}
              </label>
            ))}
          </div>
        </fieldset>
        {reply === 'email' ? (
          <Filed
            key="email"
            register={register}
            inputType="email"
            errors={errors?.email}
            fieldName="email"
            label="Email"
            required
          />
        ) : (
          <Filed key="phone" register={register} errors={errors?.phone} fieldName="phone" label="Телефон" required />
        )}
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

      <Button disabled={loading} className={`btn-secondary btn-wide mt-8 ${loading ? 'loading' : ''}`}>
        Надіслати звернення
      </Button>
      <FormStatus result={result} className="mt-4" />
    </Form>
  )
}
