// Rendered only inside the ServiceCards client component (no 'use client' of its own: it takes a
// function prop, which a server component could not pass).
import Image from 'next/image'
import type { MainServices } from '@/@types'
import type { ServiceCard } from '@/db/schema'
import { cn } from '@/lib/utils'

type CardData = Pick<ServiceCard | MainServices, 'title_ua' | 'short_text' | 'icon_url'>

interface Props extends CardData {
  className?: string
  onClick: (card: CardData) => void
  /** h2 under the page's h1 (home page), h3 under a section's h2 (service page). */
  heading?: 'h2' | 'h3'
}

/**
 * A service with an «Замовити» button that opens the order form. The button's ::after covers the
 * whole card, so a click anywhere on it orders, while keyboard and screen readers get one button
 * named after the service.
 */
export default function Card({ title_ua, short_text, icon_url, onClick, heading: Heading = 'h2', className }: Props) {
  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col rounded-2xl border bg-white/40 px-6 py-8 shadow-sm backdrop-blur-lg transition delay-75 duration-100 hover:bg-white hover:shadow-2xl motion-safe:hover:-translate-y-1 motion-reduce:transition-none lg:min-h-[220px] lg:w-80 lg:px-8 lg:py-12',
        className
      )}
    >
      <div className="flex items-center gap-4">
        {/* Decorative: the title next to it names the service. */}
        <Image src={`${icon_url}`} width="48" height="48" alt="" />
        <Heading className="text-xl font-semibold text-gray-700">{title_ua}</Heading>
      </div>
      <p className="mt-5 leading-snug font-light text-gray-700">{short_text}</p>
      <button
        type="button"
        onClick={() => onClick({ title_ua, short_text, icon_url })}
        // Pushed to the bottom: the buttons line up across cards of different text length.
        className="mt-auto self-end pt-4 text-sm text-gray-700 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-primary"
      >
        Замовити<span className="sr-only">{` ${title_ua}`}</span> <span aria-hidden="true">&gt;</span>
      </button>
    </div>
  )
}
