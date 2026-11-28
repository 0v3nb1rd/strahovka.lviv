import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { googleSignInEnabled } from '@/lib/auth'
import { getSession } from '@/lib/auth/session'
import { afterSignInPath } from '@/lib/auth/redirect'

import AuthCard from './AuthCard'
import SignInForm from './SignInForm'

export const metadata: Metadata = {
  title: 'Вхід | Страхування Львів',
  description: 'Вхід на сайт strahovka.lviv.ua.',
  alternates: { canonical: '/login/' },
  robots: { index: false, follow: false },
}

type SearchParams = { next?: string | string[]; error?: string | string[] }

export default async function LoginPage(props: { searchParams: Promise<SearchParams> }) {
  const { next, error } = await props.searchParams
  const nextPath = typeof next === 'string' ? next : undefined

  // Already signed in, or back from Google (its callback returns here): go on.
  const session = await getSession()
  if (session) redirect(afterSignInPath(nextPath, session.user.role))

  return (
    <AuthCard title="Вхід">
      <SignInForm google={googleSignInEnabled} next={nextPath} oauthError={typeof error === 'string'} />
    </AuthCard>
  )
}
