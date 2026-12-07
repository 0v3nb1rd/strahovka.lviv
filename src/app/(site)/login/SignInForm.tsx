'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { authClient } from '@/lib/auth-client'
import { afterSignInPath } from '@/lib/auth/redirect'

import { Field, FormMessage, authErrorMessage } from './fields'
import { Button } from '@/components/ui/button'
import SectionDivider from '@/components/SectionDivider'

type Props = { google: boolean; next?: string; oauthError: boolean }

export default function SignInForm({ google, next, oauthError }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(
    oauthError ? 'Не вдалося увійти через Google. Спробуйте ще раз.' : null
  )

  // Google returns to /login/, which redirects a signed-in user to `next` (checked on the server).
  const loginUrl = next ? `/login/?next=${encodeURIComponent(next)}` : '/login/'

  async function signInWithGoogle() {
    setPending(true)
    setError(null)
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: loginUrl,
      errorCallbackURL: `${loginUrl}${next ? '&' : '?'}error=google`,
    })
    // On success the browser is already leaving for Google.
    if (error) {
      setError(authErrorMessage(error))
      setPending(false)
    }
  }

  async function signInWithPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const { data, error } = await authClient.signIn.email({
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    })
    if (error || !data) {
      setError(authErrorMessage(error))
      setPending(false)
      return
    }
    router.replace(afterSignInPath(next, (data.user as { role?: string }).role))
    router.refresh()
  }

  return (
    <div>
      {google && (
        <>
          <Button
            type="button"
            variant="outline"
            size="cta"
            onClick={signInWithGoogle}
            disabled={pending}
            className="w-full gap-3 normal-case"
          >
            <GoogleIcon />
            Увійти через Google
          </Button>
          <SectionDivider className="my-6">або</SectionDivider>
        </>
      )}

      <form onSubmit={signInWithPassword} className="flex flex-col gap-2">
        <Field id="email" label="Email" type="email" autoComplete="email" />
        <Field id="password" label="Пароль" type="password" autoComplete="current-password" />
        <Button type="submit" variant="secondary" size="cta" loading={pending} className="mt-4 w-full">
          Увійти
        </Button>
      </form>

      <FormMessage error={error} />

      <p className="mt-6 text-center">
        <Link href="/login/forgot-password/" className="underline-offset-4 hover:underline">
          Забули пароль?
        </Link>
      </p>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}
