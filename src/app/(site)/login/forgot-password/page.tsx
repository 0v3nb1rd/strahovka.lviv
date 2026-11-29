import type { Metadata } from 'next'

import AuthCard from '../AuthCard'
import ForgotPasswordForm from './ForgotPasswordForm'

export const metadata: Metadata = {
  title: 'Відновлення пароля | Страхування Львів',
  description: 'Відновлення пароля на сайті strahovka.lviv.ua.',
  alternates: { canonical: '/login/forgot-password/' },
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Відновлення пароля">
      <ForgotPasswordForm />
    </AuthCard>
  )
}
