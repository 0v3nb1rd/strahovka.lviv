'use client'

import { EyeIcon, ClockIcon } from 'lucide-react'
import Badge from '../Badge'
import { useEffect, useState } from 'react'

import { isoDay, shortDay } from '@/lib/dates'

// import { useEffect } from 'react'

interface Props {
  id?: number
  views?: number
  category?: string | null
  date?: Date | null
  isFullPage?: boolean
}

export default function HeaderBlock({ id, date, views, category, isFullPage }: Props) {
  const [viewsCount, setViesCount] = useState(views || 0)

  useEffect(() => {
    if (isFullPage) {
      const incViews = async () => {
        await fetch('/api/news/view', {
          next: { revalidate: 10 },
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        })
        setViesCount(viewsCount + 1)
      }
      incViews()
    }
  }, [])

  return (
    <ul className="header mb-3 flex flex-wrap gap-x-6 gap-y-2">
      <li className="">
        <div>
          <Badge variant="primary">{category}</Badge>
        </div>
      </li>
      <li className="flex items-center gap-2">
        <ClockIcon size={16} aria-hidden="true" />
        {/* Kyiv day on both server and browser (a local time zone would differ near midnight). */}
        {date && (
          <time dateTime={isoDay(date)} className="text-base">
            {shortDay(date)}
          </time>
        )}
      </li>
      <li className="ml-auto flex items-center gap-2">
        <EyeIcon size={22} aria-hidden="true" />
        {/* Plain text: daisyUI `countdown` drew only 00–99 (a post with 107 views showed nothing). */}
        <span className="text-base tabular-nums">
          <span className="sr-only">Переглядів: </span>
          {viewsCount.toLocaleString('uk-UA')}
        </span>
      </li>
    </ul>
  )
}
