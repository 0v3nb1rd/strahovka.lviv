import { isoDay, longDay } from '@/lib/dates'

/** «Оновлено 2 грудня 2026 р.»: when the page's text was last saved in the admin (`updated_at`). */
export default function UpdatedDate({ date, className = '' }: { date: Date; className?: string }) {
  return (
    <p className={`text-sm text-gray-600 ${className}`}>
      Оновлено <time dateTime={isoDay(date)}>{longDay(date)}</time>
    </p>
  )
}
