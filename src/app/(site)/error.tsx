'use client'
import Link from 'next/link'

import ErrorScreen from '@/components/ErrorScreen'

// An unexpected error while rendering a page of the site. The error's own message is not shown:
// in production it is a generic English text, the details are in the server log (error.digest).
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <ErrorScreen
      title="Щось пішло не так"
      text="Сторінка не завантажилась. Спробуйте ще раз або поверніться на головну."
    >
      <button type="button" onClick={() => retry()} className="btn-secondary btn">
        Спробувати ще раз
      </button>
      <Link href="/" className="btn-outline btn">
        На головну
      </Link>
    </ErrorScreen>
  )
}
