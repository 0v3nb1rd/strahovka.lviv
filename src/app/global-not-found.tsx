// 404 for URLs that match no route (next.config.js: experimental.globalNotFound). The site has two root
// layouts, (site) and (admin), so there is no layout to build it from: this page has its own <html>.
import type { Metadata } from 'next'
import Link from 'next/link'

import ErrorScreen, { NOT_FOUND_TEXT, NOT_FOUND_TITLE } from '@/components/ErrorScreen'

import '@/styles/site.css'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = {
  title: `${NOT_FOUND_TITLE} | Strahovka.lviv`,
}

export default function GlobalNotFound() {
  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" suppressHydrationWarning>
      <body className="bg-gray-200">
        {/* No site header here: centred on the screen instead of below it. */}
        <ErrorScreen title={NOT_FOUND_TITLE} text={NOT_FOUND_TEXT} className="min-h-screen justify-center py-16">
          <Link href="/" className={buttonVariants({ variant: 'secondary', size: 'cta' })}>
            На головну
          </Link>
          <Link href="/contacts/" className={buttonVariants({ variant: 'outline', size: 'cta' })}>
            Контакти
          </Link>
        </ErrorScreen>
      </body>
    </html>
  )
}
