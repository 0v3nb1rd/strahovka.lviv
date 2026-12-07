'use client'
import Link from 'next/link'

import ErrorScreen from '@/components/ErrorScreen'
import { Button, buttonVariants } from '@/components/ui/button'

// An unexpected error while rendering a page of the site. The error's own message is not shown:
// in production it is a generic English text, the details are in the server log (error.digest).
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <ErrorScreen
      title="Щось пішло не так"
      text="Сторінка не завантажилась. Спробуйте ще раз або поверніться на головну."
    >
      <Button type="button" variant="secondary" size="cta" onClick={() => retry()}>
        Спробувати ще раз
      </Button>
      <Link href="/" className={buttonVariants({ variant: 'outline', size: 'cta' })}>
        На головну
      </Link>
    </ErrorScreen>
  )
}
