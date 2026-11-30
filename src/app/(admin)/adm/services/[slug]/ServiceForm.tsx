'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { DraftNotice, PreviewButton, RichTextContent, RichTextEditor, useLocalDraft } from '@/components/RichTextEditor'
import { useUnsavedGuard } from '../../components/useUnsavedGuard'
import { SERVICE_LIMITS, validateServiceUpdate } from '@/lib/validation/service'

type Fields = { title: string; category_ua: string; short_text: string; full_text: string }
type Status = { kind: 'ok' | 'error'; text: string } | null

const ERROR_BY_STATUS: Record<number, string> = {
  401: 'Сесія скінчилась — увійдіть знову в новій вкладці, потім натисніть «Зберегти» ще раз',
  403: 'Немає прав на редагування',
}

/** Service category editor: title, badge, short text, page text; one save for all four. */
export function ServiceForm({
  id,
  slug,
  imageUrl,
  initial,
}: {
  id: number
  slug: string
  /** Page picture, shown in the preview (not editable here). */
  imageUrl: string
  initial: Fields
}) {
  const [saved, setSaved] = useState(initial)
  const [fields, setFields] = useState(initial)
  // Remounts the editor with the HTML the server stored (sanitizeRich may have removed something).
  const [editorKey, setEditorKey] = useState(0)
  const [status, setStatus] = useState<Status>(null)
  const [saving, startSaving] = useTransition()
  const dirty = (Object.keys(fields) as (keyof Fields)[]).some((k) => fields[k] !== saved[k])

  useUnsavedGuard(dirty)
  // Unsaved edits survive a closed tab or a crash: a copy in this browser, offered on the next visit.
  const localDraft = useLocalDraft(`strahovka-cms:service:${id}`, fields, saved)

  const set = (key: keyof Fields) => (value: string) => {
    if (saving) return // the response replaces `fields`: a change typed meanwhile would be lost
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
        localDraft.clear()
        if (stored.full_text !== fields.full_text) setEditorKey((k) => k + 1)
        setStatus({ kind: 'ok', text: 'Збережено' })
      } catch {
        setStatus({ kind: 'error', text: 'Мережева помилка — зміни не збережено' })
      }
    })
  }

  const input = 'input-bordered input w-full'
  return (
    <form onSubmit={submit} aria-busy={saving} className="mx-auto flex max-w-4xl flex-col gap-6 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold">Редагування послуги</h1>
        <a href={`/services/${slug}/`} target="_blank" rel="noopener noreferrer" className="link text-sm">
          Відкрити на сайті
        </a>
      </div>

      {localDraft.draft && (
        <DraftNotice
          savedAt={localDraft.draft.savedAt}
          onRestore={() => {
            const value = localDraft.restore()
            if (!value) return
            setFields(value)
            setEditorKey((k) => k + 1) // the editor takes `value` only on mount
            setStatus(null)
          }}
          onDiscard={localDraft.discard}
        />
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Заголовок</span>
        <input
          className={input}
          required
          maxLength={SERVICE_LIMITS.title}
          value={fields.title}
          readOnly={saving}
          onChange={(e) => set('title')(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Бейдж</span>
        <input
          className={input}
          maxLength={SERVICE_LIMITS.category_ua}
          value={fields.category_ua}
          readOnly={saving}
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
          readOnly={saving}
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
          readOnly={saving}
          labelledBy="service-full-text-label"
        />
        <input type="hidden" name="full_text" value={fields.full_text} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" aria-disabled={saving} className={`btn-primary btn ${saving ? 'loading' : ''}`}>
          Зберегти
        </button>
        {/* Same classes as the public /services/<slug>/ page; built from the form, no request. */}
        <PreviewButton>
          {() => (
            <div className="flex flex-col gap-8 rounded-2xl bg-white p-6">
              <div className="flex flex-col items-center">
                {fields.category_ua && (
                  <span className="badge-secondary badge badge-lg mb-3">{fields.category_ua}</span>
                )}
                <h2 className="mb-2 max-w-2xl text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl md:leading-tight">
                  {fields.title}
                </h2>
              </div>
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- preview only, the page uses next/image
                <img src={imageUrl} alt="" className="h-52 w-full rounded-2xl object-cover sm:h-64 md:h-[480px]" />
              )}
              <RichTextContent html={fields.full_text} className="mx-auto max-w-[840px] text-lg text-black/60" />
              {fields.short_text && (
                <p className="border-t border-black/10 pt-4 text-sm text-gray-500">
                  Короткий опис (картки послуг і пошуковики): {fields.short_text}
                </p>
              )}
            </div>
          )}
        </PreviewButton>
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
