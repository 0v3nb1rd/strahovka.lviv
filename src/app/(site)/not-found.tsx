import Link from 'next/link'

import ErrorScreen, { NOT_FOUND_TEXT, NOT_FOUND_TITLE } from '@/components/ErrorScreen'

// notFound() in the site's pages: a missing service, article or blog category.
// URLs that match no route at all get app/global-not-found.tsx.
export default function NotFound() {
  return (
    <ErrorScreen title={NOT_FOUND_TITLE} text={NOT_FOUND_TEXT}>
      <Link href="/" className="btn-secondary btn">
        На головну
      </Link>
      <Link href="/contacts/" className="btn-outline btn">
        Контакти
      </Link>
    </ErrorScreen>
  )
}
