'use client'

import Link from 'next/link'
import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

import { Field, FormMessage, authErrorMessage } from '../fields'
import { Button, buttonVariants } from '@/components/ui/button'

export default function ResetPasswordForm({ token }: { token: string | null }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(token ? null : authErrorMessage({ code: 'INVALID_TOKEN' }))
  const [done, setDone] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    const form = new FormData(event.currentTarget)
    const newPassword = String(form.get('password') ?? '')
    if (newPassword !== String(form.get('confirm') ?? '')) {
      setError('Паролі не збігаються.')
      return
    }
    setPending(true)
    setError(null)
    const { error } = await authClient.resetPassword({ newPassword, token })
    setPending(false)
    if (error) setError(authErrorMessage(error))
    else setDone(true)
  }

  if (done) {
    return (
      <div>
        <FormMessage success="Пароль змінено. Усі попередні сеанси завершено — увійдіть з новим паролем." />
        <p className="mt-6 text-center">
          <Link href="/login/" className={buttonVariants({ variant: 'secondary', size: 'cta' })}>
            Увійти
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div>
      {token && (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <Field
            id="password"
            label="Новий пароль (щонайменше 12 символів)"
            type="password"
            autoComplete="new-password"
            minLength={12}
          />
          <Field id="confirm" label="Повторіть пароль" type="password" autoComplete="new-password" minLength={12} />
          <Button type="submit" variant="secondary" size="cta" loading={pending} className="mt-4 w-full">
            Зберегти пароль
          </Button>
        </form>
      )}
      <FormMessage error={error} />
      <p className="mt-6 text-center">
        <Link href={token ? '/login/' : '/login/forgot-password/'} className="underline-offset-4 hover:underline">
          {token ? 'Повернутися до входу' : 'Надіслати новий лист'}
        </Link>
      </p>
    </div>
  )
}
