'use client'

import { useEffect, useState } from 'react'

import { ThumbsUpIcon, Share2Icon } from 'lucide-react'

interface Props {
  id?: number
  likes?: number
  /** The article's address on this site (`/blog/<category>/<slug>/`) and title, for «Поділитися». */
  path: string
  title: string
}

type ShareNote = 'copied' | 'failed' | null

export default function FooterBlock({ id, likes, path, title }: Props) {
  const [likesCount, setLikesCount] = useState(likes || 0)
  const [isLiked, setIsLiked] = useState(false)
  const [shareNote, setShareNote] = useState<ShareNote>(null)

  // The note disappears after a few seconds (it was already announced by the status region).
  useEffect(() => {
    if (!shareNote) return
    const timer = setTimeout(() => setShareNote(null), 3000)
    return () => clearTimeout(timer)
  }, [shareNote])

  // System share sheet where there is one (phones, some desktops), otherwise copy the link.
  // Not the card's link: in a news card the click must not also open the article.
  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const url = new URL(path, window.location.origin).href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // Closed by the user, or blocked: nothing to report.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareNote('copied')
    } catch {
      setShareNote('failed')
    }
  }

  const handleLikes = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()

    if (!isLiked) {
      setLikesCount(likesCount + 1)
      setIsLiked(true)
      await fetch('/api/news/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'increment' }),
      })
    } else {
      setLikesCount(likesCount - 1)
      setIsLiked(false)
      await fetch('/api/news/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'decrement' }),
      })
    }
  }

  return (
    // Above the card's stretched title link (NewsCard), so the buttons stay clickable.
    <div className="relative z-20 flex gap-10 px-5 py-4">
      {/* «Коментарі» and «Зберегти» were removed (01.12.2026): they did nothing; see the plan. */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={handleShare} aria-label="Поділитися статтею" className="group">
          <Share2Icon size={22} aria-hidden="true" className="transition motion-safe:group-hover:scale-110" />
        </button>
        <span role="status" className="text-sm text-gray-500">
          {shareNote === 'copied' && 'Посилання скопійовано'}
          {shareNote === 'failed' && 'Не вдалося скопіювати посилання'}
        </span>
      </div>
      <button
        type="button"
        onClick={handleLikes}
        // The name includes the count: the visible number alone is not announced inside a labelled button.
        aria-label={`Подобається: ${likesCount}`}
        aria-pressed={isLiked}
        className="group z-20 ml-auto flex items-center gap-2"
      >
        <ThumbsUpIcon
          size={22}
          aria-hidden="true"
          className={`transition motion-safe:group-hover:scale-110 ${isLiked ? 'text-red-500' : ''}`}
        />
        {/* Plain text, not daisyUI `countdown` (00–99 only). */}
        <span className="text-base tabular-nums">{likesCount.toLocaleString('uk-UA')}</span>
      </button>
    </div>
  )
}
