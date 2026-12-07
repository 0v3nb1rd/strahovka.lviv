import Link from 'next/link'

import ErrorScreen, { NOT_FOUND_TEXT, NOT_FOUND_TITLE } from '@/components/ErrorScreen'
import { buttonVariants } from '@/components/ui/button'

// notFound() in the site's pages: a missing service, article or blog category.
// URLs that match no route at all get app/global-not-found.tsx.
export default function NotFound() {
  return (
    <ErrorScreen title={NOT_FOUND_TITLE} text={NOT_FOUND_TEXT}>
      <Link href="/" className={buttonVariants({ variant: 'secondary', size: 'cta' })}>
        На головну
      </Link>
      <Link href="/contacts/" className={buttonVariants({ variant: 'outline', size: 'cta' })}>
        Контакти
      </Link>
    </ErrorScreen>
  )
}
