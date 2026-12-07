'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { DraftNotice, PreviewButton, RichTextContent, RichTextEditor, useLocalDraft } from '@/components/RichTextEditor'
import { useUnsavedGuard } from '../../components/useUnsavedGuard'
import { SERVICE_LIMITS, validateServiceUpdate, type CardInput } from '@/lib/validation/service'
import { CardsEditor, fromDraft, toDraft, type CardDraft } from './CardsEditor'

type TextFields = { title: string; category_ua: string; short_text: string; full_text: string }
type Fields = TextFields & { cards: CardDraft[] }
type Initial = TextFields & { cards: CardInput[] }

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
type Status = { kind: 'ok' | 'error'; text: string } | null

const ERROR_BY_STATUS: Record<number, string> = {
  401: 'Сесія скінчилась — увійдіть знову в новій вкладці, потім натисніть «Зберегти» ще раз',
  403: 'Немає прав на редагування',
}

/** Service category editor: title, badge, short text, page text and order cards; one save for all. */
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
  initial: Initial
}) {
  const [saved, setSaved] = useState<Fields>(() => ({ ...initial, cards: initial.cards.map(toDraft) }))
  const [fields, setFields] = useState(saved)
  // Remounts the editor with the HTML the server stored (sanitizeRich may have removed something).
  const [editorKey, setEditorKey] = useState(0)
  const [status, setStatus] = useState<Status>(null)
  const [saving, startSaving] = useTransition()
  const dirty = !same(fields, saved)

  useUnsavedGuard(dirty)
  // Unsaved edits survive a closed tab or a crash: a copy in this browser, offered on the next visit.
  const localDraft = useLocalDraft(`strahovka-cms:service:${id}`, fields, saved)

  const set =
    <K extends keyof Fields>(key: K) =>
    (value: Fields[K]) => {
      if (saving) return // the response replaces `fields`: a change typed meanwhile would be lost
      setFields((f) => ({ ...f, [key]: value }))
      setStatus(null) // an old «Збережено» or error no longer describes the form
    }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const body = { id, data: { ...fields, cards: fields.cards.map(fromDraft) } }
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
          cards: (json.cards as CardInput[]).map((c) => ({
            id: c.id,
            title_ua: c.title_ua ?? '',
            short_text: c.short_text ?? '',
            icon_url: c.icon_url ?? '',
            key: `c${c.id}`,
          })),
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

  const input = 'input w-full'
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
            // A copy saved before cards were editable has no `cards`: keep the current ones.
            setFields({ ...value, cards: value.cards ?? fields.cards })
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
          className="textarea w-full text-base"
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

      <CardsEditor cards={fields.cards} onChange={set('cards')} readOnly={saving} />

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" aria-disabled={saving} aria-busy={saving} className="btn btn-primary">
          {saving && <span className="loading loading-xs loading-spinner" aria-hidden="true" />}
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
                <h2 className="mb-2 max-w-2xl text-center text-2xl leading-tight font-bold sm:text-3xl md:text-4xl md:leading-tight">
                  {fields.title}
                </h2>
              </div>
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- preview only, the page uses next/image
                <img src={imageUrl} alt="" className="h-52 w-full rounded-2xl object-cover sm:h-64 md:h-[480px]" />
              )}
              <RichTextContent html={fields.full_text} className="mx-auto max-w-[840px] text-lg text-black/60" />
              {fields.cards.length > 0 && (
                <div className="flex flex-col gap-4">
                  <h3 className="text-center text-2xl font-bold text-gray-600">{fields.title} замовити:</h3>
                  <ul className="flex flex-wrap justify-center gap-4">
                    {fields.cards.map((c) => (
                      <li key={c.key} className="flex w-72 flex-col rounded-2xl border bg-white/40 px-6 py-8 shadow-sm">
                        <div className="flex items-center gap-4">
                          {/* eslint-disable-next-line @next/next/no-img-element -- preview of a local svg */}
                          <img src={c.icon_url} alt="" width={48} height={48} />
                          <span className="text-xl font-semibold text-gray-700">{c.title_ua}</span>
                        </div>
                        <p className="mt-5 leading-5 font-light text-gray-700">{c.short_text}</p>
                        <span className="mt-4 self-end text-sm text-gray-700">Замовити &gt;</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
