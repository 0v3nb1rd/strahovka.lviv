import type { Metadata } from 'next'

import AuthCard from '../AuthCard'
import ResetPasswordForm from './ResetPasswordForm'

export const metadata: Metadata = {
  title: 'Новий пароль | Страхування Львів',
  description: 'Встановлення нового пароля на сайті strahovka.lviv.ua.',
  alternates: { canonical: '/login/reset-password/' },
  robots: { index: false, follow: false },
}

type SearchParams = { token?: string | string[]; error?: string | string[] }

// Better Auth's emailed link checks the token and redirects here with ?token=… or ?error=INVALID_TOKEN.
export default async function ResetPasswordPage(props: { searchParams: Promise<SearchParams> }) {
  const { token, error } = await props.searchParams

  return (
    <AuthCard title="Новий пароль">
      <ResetPasswordForm token={typeof token === 'string' && !error ? token : null} />
    </AuthCard>
  )
}
