// Body of POST /api/edit/service/ (service category editor). No server imports: the admin form
// uses the same limits and check before sending. HTML in `full_text` is cleaned by `sanitizeRich`
// on write (lib/_actions/services.ts), not here.

export const SERVICE_LIMITS = { title: 200, category_ua: 60, short_text: 500, full_text: 100_000 } as const

export type ServiceUpdate = { id: number; title: string; category_ua: string; short_text: string; full_text: string }

const LABEL = { title: 'Заголовок', category_ua: 'Бейдж', short_text: 'Короткий опис', full_text: 'Текст сторінки' }
const PLAIN = ['title', 'category_ua', 'short_text'] as const

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Validates `{ id, data: { title, category_ua, short_text, full_text } }` and returns only these
 * fields. Plain-text fields are trimmed and must not contain `<` or `>`; they are stored as typed
 * (no HTML entities, so `&` stays `&` across saves).
 */
export function validateServiceUpdate(
  input: unknown
): { ok: true; value: ServiceUpdate } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error })
  if (!isObject(input) || !isObject(input.data)) return fail('Невірний запит')
  const { id, data } = input
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) return fail('Невірний id')

  const value = { id } as ServiceUpdate
  for (const key of [...PLAIN, 'full_text'] as const) {
    const raw = data[key]
    if (typeof raw !== 'string') return fail(`${LABEL[key]}: має бути текстом`)
    const text = key === 'full_text' ? raw : raw.trim()
    if (text.length > SERVICE_LIMITS[key]) return fail(`${LABEL[key]}: не довше ${SERVICE_LIMITS[key]} символів`)
    if (key !== 'full_text' && /[<>]/.test(text)) return fail(`${LABEL[key]}: символи < і > не дозволені`)
    value[key] = text
  }
  if (!value.title) return fail(`${LABEL.title}: обов'язкове поле`)
  return { ok: true, value }
}
