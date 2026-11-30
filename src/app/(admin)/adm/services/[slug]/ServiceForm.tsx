'use client'

import { useEffect, useState, useTransition, type FormEvent } from 'react'

import { RichTextEditor } from '@/components/RichTextEditor'
import { SERVICE_LIMITS, validateServiceUpdate } from '@/lib/validation/service'

type Fields = { title: string; category_ua: string; short_text: string; full_text: string }
type Status = { kind: 'ok' | 'error'; text: string } | null

const ERROR_BY_STATUS: Record<number, string> = {
  401: 'Сесія скінчилась — увійдіть знову в новій вкладці, потім натисніть «Зберегти» ще раз',
  403: 'Немає прав на редагування',
}

/** Service category editor: title, badge, short text, page text; one save for all four. */
export function ServiceForm({ id, slug, initial }: { id: number; slug: string; initial: Fields }) {
  const [saved, setSaved] = useState(initial)
  const [fields, setFields] = useState(initial)
  // Remounts the editor with the HTML the server stored (sanitizeRich may have removed something).
  const [editorKey, setEditorKey] = useState(0)
  const [status, setStatus] = useState<Status>(null)
  const [saving, startSaving] = useTransition()
  const dirty = (Object.keys(fields) as (keyof Fields)[]).some((k) => fields[k] !== saved[k])

  // Unsaved changes: warn on closing the tab and on in-app links (client navigation does not fire
  // beforeunload). Links opening a new tab or with a modifier key leave this page alone.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]')
      if (!link || link.getAttribute('target') === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
        return
      if (!window.confirm('Є незбережені зміни. Піти зі сторінки без збереження?')) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    window.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }))
    setStatus(null) // an old «Збережено» or error no longer describes the form
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const body = { id, data: fields }
    const local = validateServiceUpdate(body)
    if (!local.ok) return setStatus({ kind: 'error', text: local.error })
    setStatus(null)
    startSaving(async () => {
      try {
        const res = await fetch('/api/edit/service/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const json = await res.json().catch(() => null)
        if (!res.ok) {
          setStatus({ kind: 'error', text: ERROR_BY_STATUS[res.status] ?? json?.error ?? `Помилка ${res.status}` })
          return
        }
        const stored: Fields = {
          title: json.title,
          category_ua: json.category_ua ?? '',
          short_text: json.short_text ?? '',
          full_text: json.full_text ?? '',
        }
        setSaved(stored)
        setFields(stored)
        if (stored.full_text !== fields.full_text) setEditorKey((k) => k + 1)
        setStatus({ kind: 'ok', text: 'Збережено' })
      } catch {
        setStatus({ kind: 'error', text: 'Мережева помилка — зміни не збережено' })
      }
    })
  }

  const input = 'input-bordered input w-full'
  return (
    <form onSubmit={submit} className="mx-auto flex max-w-4xl flex-col gap-6 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold">Редагування послуги</h1>
        <a href={`/services/${slug}/`} target="_blank" rel="noopener noreferrer" className="link text-sm">
          Відкрити на сайті
        </a>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Заголовок</span>
        <input
          className={input}
          required
          maxLength={SERVICE_LIMITS.title}
          value={fields.title}
          onChange={(e) => set('title')(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Бейдж</span>
        <input
          className={input}
          maxLength={SERVICE_LIMITS.category_ua}
          value={fields.category_ua}
          onChange={(e) => set('category_ua')(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Короткий опис</span>
        <textarea
          className="textarea-bordered textarea w-full text-base"
          rows={3}
          maxLength={SERVICE_LIMITS.short_text}
          value={fields.short_text}
          onChange={(e) => set('short_text')(e.target.value)}
        />
        <span className="text-xs text-gray-500">Показується в картці послуги й у пошуковиках.</span>
      </label>

      <div className="flex flex-col gap-1">
        <span id="service-full-text-label" className="text-sm font-semibold">
          Текст сторінки
        </span>
        <RichTextEditor
          key={editorKey}
          value={fields.full_text}
          onChange={set('full_text')}
          labelledBy="service-full-text-label"
        />
        <input type="hidden" name="full_text" value={fields.full_text} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" aria-disabled={saving} className={`btn-primary btn ${saving ? 'loading' : ''}`}>
          Зберегти
        </button>
        <span
          role="status"
          aria-live="polite"
          className={status?.kind === 'error' ? 'text-sm text-red-600' : 'text-sm text-gray-600'}
        >
          {status?.text ?? (dirty ? 'Є незбережені зміни' : '')}
        </span>
      </div>
    </form>
  )
}
