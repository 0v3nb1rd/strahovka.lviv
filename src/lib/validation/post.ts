// Body of POST/PUT /api/edit/post/ (article editor). No server imports: the admin form runs the same
// check before sending. `full_text` HTML is cleaned with `sanitizeRich` on write, not here.

import { SLUG_MAX } from '@/lib/slug'

export const POST_CATEGORIES = { news: 'Новини', tips: 'Поради' } as const
export type PostCategory = keyof typeof POST_CATEGORIES
const STATUSES = ['draft', 'published'] as const

export const POST_LIMITS = { title: 200, slug: SLUG_MAX, short_text: 500, image_url: 500, full_text: 100_000 } as const

export type PostInput = {
  title: string
  category: PostCategory
  slug: string
  short_text: string
  image_url: string
  full_text: string
  status: (typeof STATUSES)[number]
}

const LABEL = {
  title: 'Заголовок',
  slug: 'Адреса',
  short_text: 'Короткий опис',
  image_url: 'Картинка',
  full_text: 'Текст',
}
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
// A file on this site (/photos/…) only, until uploads exist: next/image accepts no remote host but
// the ones in next.config.js, and a local src with ?query or #hash throws (breaks the page and the build).
const IMAGE = /^\/(?!\/)[A-Za-z0-9._~/-]+$/

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Validates the article fields and returns only them (id, author, counters are not accepted). */
export function validatePostInput(input: unknown): { ok: true; value: PostInput } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error })
  if (!isObject(input)) return fail('Невірний запит')

  const text: Partial<Record<keyof typeof LABEL, string>> = {}
  for (const key of Object.keys(LABEL) as (keyof typeof LABEL)[]) {
    const raw = input[key]
    if (typeof raw !== 'string') return fail(`${LABEL[key]}: має бути текстом`)
    const value = key === 'full_text' ? raw : raw.trim()
    if (value.length > POST_LIMITS[key]) return fail(`${LABEL[key]}: не довше ${POST_LIMITS[key]} символів`)
    if ((key === 'title' || key === 'short_text') && /[<>]/.test(value))
      return fail(`${LABEL[key]}: символи < і > не дозволені`)
    text[key] = value
  }
  if (!text.title) return fail(`${LABEL.title}: обов'язкове поле`)
  if (!text.slug || !SLUG.test(text.slug))
    return fail(`${LABEL.slug}: лише малі латинські літери, цифри й дефіси між ними (наприклад, nova-stattia)`)
  if (text.image_url && !IMAGE.test(text.image_url))
    return fail(`${LABEL.image_url}: шлях до файлу на сайті, наприклад /photos/news/img_1.jpg (без ? і #)`)

  const { category, status } = input
  if (typeof category !== 'string' || !Object.hasOwn(POST_CATEGORIES, category)) return fail('Невідома категорія')
  if (typeof status !== 'string' || !(STATUSES as readonly string[]).includes(status)) return fail('Невідомий статус')

  return {
    ok: true,
    value: {
      ...(text as Omit<PostInput, 'category' | 'status'>),
      category: category as PostCategory,
      status: status as PostInput['status'],
    },
  }
}
