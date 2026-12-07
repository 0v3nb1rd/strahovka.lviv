'use client'

import Link from 'next/link'
import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

import { Field, FormMessage, authErrorMessage } from '../fields'
import { Button } from '@/components/ui/button'

export default function ForgotPasswordForm() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const { error } = await authClient.requestPasswordReset({
      email: String(form.get('email') ?? ''),
      redirectTo: '/login/reset-password/',
    })
    setPending(false)
    // Same answer whether or not the email is registered.
    if (error) setError(authErrorMessage(error))
    else setSent(true)
  }

  return (
    <div>
      {sent ? (
        <FormMessage success="Якщо акаунт із цим email існує, ми надіслали на нього лист із посиланням для зміни пароля. Посилання діє 1 годину." />
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <p className="mb-2">Вкажіть email акаунта — надішлемо посилання для встановлення нового пароля.</p>
          <Field id="email" label="Email" type="email" autoComplete="email" />
          <Button type="submit" variant="secondary" size="cta" loading={pending} className="mt-4 w-full">
            Надіслати посилання
          </Button>
          <FormMessage error={error} />
        </form>
      )}
      <p className="mt-6 text-center">
        <Link href="/login/" className="underline-offset-4 hover:underline">
          Повернутися до входу
        </Link>
      </p>
    </div>
  )
}
