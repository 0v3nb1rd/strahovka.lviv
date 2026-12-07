'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

import { DraftNotice, PreviewButton, RichTextContent, RichTextEditor, useLocalDraft } from '@/components/RichTextEditor'
import { slugify } from '@/lib/slug'
import { POST_CATEGORIES, POST_LIMITS, validatePostInput, type PostInput } from '@/lib/validation/post'
import { useUnsavedGuard } from '../components/useUnsavedGuard'
import { DeletePost } from './DeletePost'

type Status = { kind: 'ok' | 'error'; text: string } | null

const EMPTY: PostInput = {
  title: '',
  category: 'news',
  slug: '',
  short_text: '',
  image_url: '',
  full_text: '',
  status: 'draft',
}

const ERROR_BY_STATUS: Record<number, string> = {
  401: 'Сесія скінчилась — увійдіть знову в новій вкладці, потім натисніть «Зберегти» ще раз',
  403: 'Немає прав на редагування',
}

/** Article editor: create (no `id`) or edit. One save for all fields. */
export function PostForm({ id, initial = EMPTY }: { id?: number; initial?: PostInput }) {
  const router = useRouter()
  const [saved, setSaved] = useState(initial)
  const [fields, setFields] = useState(initial)
  // A new article takes its address from the title until the address is edited by hand; an existing
  // one keeps its address (changing it breaks links to the published page).
  const [slugAuto, setSlugAuto] = useState(!id)
  const [editorKey, setEditorKey] = useState(0)
  const [status, setStatus] = useState<Status>(null)
  const [saving, startSaving] = useTransition()
  const dirty = (Object.keys(fields) as (keyof PostInput)[]).some((k) => fields[k] !== saved[k])
  useUnsavedGuard(dirty)
  // Unsaved edits survive a closed tab or a crash: a copy in this browser, offered on the next visit.
  const localDraft = useLocalDraft(`strahovka-cms:post:${id ?? 'new'}`, fields, saved)

  const set = <K extends keyof PostInput>(key: K, value: PostInput[K]) => {
    if (saving) return // the response replaces `fields`: a change made meanwhile would be lost
    setFields((f) => ({
      ...f,
      [key]: value,
      ...(key === 'title' && slugAuto ? { slug: slugify(String(value)) } : {}),
    }))
    setStatus(null)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const local = validatePostInput(fields)
    if (!local.ok) return setStatus({ kind: 'error', text: local.error })
    setStatus(null)
    startSaving(async () => {
      try {
        const res = await fetch('/api/edit/post/', {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(id ? { ...fields, id } : fields),
        })
        const json = await res.json().catch(() => null)
        if (!res.ok) {
          setStatus({ kind: 'error', text: ERROR_BY_STATUS[res.status] ?? json?.error ?? `Помилка ${res.status}` })
          return
        }
        if (!id) {
          setSaved(fields) // nothing unsaved: leaving for the edit page must not warn
          router.replace(`/adm/blog/${json.id}/`)
          return
        }
        const stored: PostInput = {
          title: json.title,
          category: json.category,
          slug: json.slug,
          short_text: json.short_text ?? '',
          image_url: json.image_url ?? '',
          full_text: json.full_text ?? '',
          status: json.status,
        }
        setSaved(stored)
        setFields(stored)
        localDraft.clear()
        if (stored.full_text !== fields.full_text) setEditorKey((k) => k + 1)
        setStatus({ kind: 'ok', text: 'Збережено' })
        router.refresh()
      } catch {
        setStatus({ kind: 'error', text: 'Мережева помилка — зміни не збережено' })
      }
    })
  }

  const input = 'input w-full'
  const publicUrl = `/blog/${saved.category}/${saved.slug}/`
  // The public URL is /blog/<category>/<slug>/: changing either breaks links to a published article.
  const changesPublishedUrl =
    !!id && saved.status === 'published' && (fields.slug !== saved.slug || fields.category !== saved.category)
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 lg:p-8">
      <form onSubmit={submit} aria-busy={saving} className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold">{id ? 'Редагування статті' : 'Нова стаття'}</h1>
          {id && saved.status === 'published' && (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="link text-sm">
              Відкрити на сайті
            </a>
          )}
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
            maxLength={POST_LIMITS.title}
            value={fields.title}
            readOnly={saving}
            onChange={(e) => set('title', e.target.value)}
          />
        </label>

        <div className="flex flex-wrap gap-6">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold">Категорія</span>
            <select
              className="select w-full"
              value={fields.category}
              aria-disabled={saving}
              onChange={(e) => set('category', e.target.value as PostInput['category'])}
            >
              {Object.entries(POST_CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-semibold">Статус</legend>
            <div className="flex gap-4">
              {(
                [
                  ['draft', 'Чернетка'],
                  ['published', 'Опубліковано'],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="status"
                    className="radio-primary radio"
                    checked={fields.status === value}
                    aria-disabled={saving}
                    onChange={() => set('status', value)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Адреса (slug)</span>
          <input
            className={`${input} font-mono text-sm`}
            maxLength={POST_LIMITS.slug}
            value={fields.slug}
            readOnly={saving}
            onChange={(e) => {
              setSlugAuto(false)
              set('slug', e.target.value)
            }}
          />
          <span className="text-xs text-gray-500">
            /blog/{fields.category}/{fields.slug || '…'}/ — латиниця, цифри й дефіси.
            {slugAuto && ' Заповнюється із заголовка, поки ви її не зміните.'}
          </span>
          {changesPublishedUrl && (
            <span className="text-xs text-amber-700">
              Стаття опублікована: стара адреса перестане працювати, посилання на неї ведуть у нікуди.
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Короткий опис</span>
          <textarea
            className="textarea w-full text-base"
            rows={3}
            maxLength={POST_LIMITS.short_text}
            value={fields.short_text}
            readOnly={saving}
            onChange={(e) => set('short_text', e.target.value)}
          />
          <span className="text-xs text-gray-500">Для пошуковиків і соцмереж.</span>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Картинка</span>
          <input
            className={input}
            maxLength={POST_LIMITS.image_url}
            placeholder="/photos/news/…"
            value={fields.image_url}
            readOnly={saving}
            onChange={(e) => set('image_url', e.target.value)}
          />
        </label>

        <div className="flex flex-col gap-1">
          <span id="post-full-text-label" className="text-sm font-semibold">
            Текст
          </span>
          <RichTextEditor
            key={editorKey}
            value={fields.full_text}
            onChange={(html) => set('full_text', html)}
            readOnly={saving}
            labelledBy="post-full-text-label"
          />
          <input type="hidden" name="full_text" value={fields.full_text} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" aria-disabled={saving} aria-busy={saving} className="btn btn-primary">
            {saving && <span className="loading loading-xs loading-spinner" aria-hidden="true" />}
            {id ? 'Зберегти' : 'Створити'}
          </button>
          {/* Same classes as the public article page; built from the form, no request. */}
          <PreviewButton>
            {() => (
              <div className="mx-auto flex max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white">
                <div className="px-5 py-4">
                  <div className="mb-3">
                    {/* The article page's category badge, in the admin's own classes. */}
                    <span className="badge text-primary-content bg-primary">{POST_CATEGORIES[fields.category]}</span>
                  </div>
                  <h2 className="line-clamp-3 text-2xl font-medium">{fields.title}</h2>
                </div>
                {fields.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- preview only, the page uses next/image
                  <img src={fields.image_url} alt="" className="h-[360px] w-full object-cover" />
                )}
                <RichTextContent html={fields.full_text} className="px-5 py-4" />
                {fields.short_text && (
                  <p className="border-t border-black/10 px-5 py-4 text-sm text-gray-500">
                    Короткий опис (пошуковики й соцмережі): {fields.short_text}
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

      {id && <DeletePost id={id} title={saved.title} />}
    </div>
  )
}
