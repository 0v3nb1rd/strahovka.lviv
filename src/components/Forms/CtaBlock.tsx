'use client'

import { useRef, useState } from 'react'
import type ReCAPTCHA from 'react-google-recaptcha'
import { Button, Form } from '../legacy-ui'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { subscribeSchema } from '@/lib/validation/schema'
import { newIdempotencyKey, sendContactForm, SendResult } from '@/lib/api'
import { FormStatus, Honeypot } from './LeadFormParts'
import LazyReCAPTCHA from './LazyReCAPTCHA'

type SubscribeValues = {
  email: string
}

export default function CtaBlock() {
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
  } = useForm<SubscribeValues>({
    // Check a field when it is left, then as it is corrected; a submit with errors focuses the first one.
    mode: 'onTouched',
    resolver: yupResolver(subscribeSchema),
  })

  const onSubmit = async (data: SubscribeValues) => {
    if (loading) return
    if (!captcha) {
      setResult({ ok: false, message: 'Підтвердіть, що ви не робот.' })
      return
    }

    setLoading(true)
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey()
    const res = await sendContactForm('form_subscribe', data, {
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
    <div className="w-full max-w-4xl rounded-2xl border-2 border-gray-100 bg-white p-14">
      <div className="flex flex-col items-center">
        <span className="-rotate-1 rounded-lg bg-yellow-100 px-2 py-px text-sm text-yellow-800">
          1000+ людей вже приєдналось
        </span>
        <h3 className="mt-2 max-w-2xl text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl md:leading-tight">
          Отримуйте актуальні пропозиції на автострахування першими!
        </h3>

        <Form
          onSubmit={(event) => handleSubmit(onSubmit)(event)}
          className="mx-auto mt-4 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:gap-0"
        >
          <input
            {...register('email')}
            type="email"
            autoComplete="email"
            aria-label="Ваш email"
            className="grow rounded-sm border-2 border-gray-300 px-3 py-3 focus:border-neutral focus:outline-hidden sm:rounded-l-2xl sm:rounded-r-none sm:border-r-0"
            placeholder="Ваш email"
          />

          <Button
            disabled={loading}
            className={`min-h-[3.3rem] rounded-sm bg-neutral px-5 py-4 font-bold text-white sm:rounded-l-none sm:rounded-r-2xl ${
              loading ? 'loading' : ''
            }`}
          >
            Підписатись
          </Button>
          <Honeypot ref={honeypotRef} />
        </Form>
        <LazyReCAPTCHA
          size="normal"
          className="mt-4"
          onChange={setCaptcha}
          onExpired={() => setCaptcha(null)}
          ref={recaptchaRef}
        />
        <FormStatus result={result} className="mt-3 text-center" />
      </div>
    </div>
  )
}
