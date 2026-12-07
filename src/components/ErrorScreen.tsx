import Image from 'next/image'

import errorMascot from '@/assets/icons/error.png'

/**
 * The «not found» and «something went wrong» pages: mascot, the page's <h1>, a line of text and the
 * ways out (links or a retry button). No 'use client': it is also used by the server not-found pages.
 */
export default function ErrorScreen({
  title,
  text,
  children,
  className = 'pb-16 pt-32',
}: {
  title: string
  text: string
  children: React.ReactNode
  /** Spacing; the default clears the site's fixed header. */
  className?: string
}) {
  return (
    // The page's <main>: Next renders these pages in place of the whole page content (no section layout).
    <main className={`flex flex-col items-center px-4 ${className}`}>
      {/* The largest thing on these pages (LCP): load it at once, not lazily. */}
      <Image src={errorMascot} alt="" loading="eager" className="mb-8 w-56" />
      <div className="max-w-md rounded-2xl bg-white px-9 py-10 text-center shadow-md">
        <h1 className="mb-3 text-3xl font-bold">{title}</h1>
        <p className="text-gray-600">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">{children}</div>
      </div>
    </main>
  )
}

// Text of both «not found» pages: (site)/not-found.tsx and app/global-not-found.tsx.
export const NOT_FOUND_TITLE = 'Сторінку не знайдено'
export const NOT_FOUND_TEXT = 'Можливо, адресу змінено або сторінку видалено. Почніть з головної або напишіть нам.'
