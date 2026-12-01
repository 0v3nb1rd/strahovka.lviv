// Body of POST /api/edit/service/ (service category editor). No server imports: the admin form
// uses the same limits and check before sending. HTML in `full_text` is cleaned by `sanitizeRich`
// on write (lib/_actions/services.ts), not here.

export const SERVICE_LIMITS = { title: 200, category_ua: 60, short_text: 500, full_text: 100_000 } as const

export const CARD_LIMITS = { title_ua: 60, short_text: 200, count: 12 } as const

/** Icons a service card may use: files in public/icons (a fixed list, so the API never stores a foreign URL). */
export const SERVICE_ICONS = [
  '/icons/car-new.svg',
  '/icons/flexibility.svg',
  '/icons/green-card.svg',
  '/icons/hand-coins.svg',
  '/icons/info.svg',
  '/icons/information.svg',
  '/icons/insurance-user.svg',
  '/icons/man-driving.svg',
  '/icons/safety.svg',
  '/icons/sale.svg',
  '/icons/save.svg',
  '/icons/security.svg',
  '/icons/service.svg',
  '/icons/tag-price.svg',
  '/icons/thumb.svg',
]

/** Names for the icon picker in the admin (what the picture shows). */
export const SERVICE_ICON_LABELS: Record<string, string> = {
  '/icons/car-new.svg': 'Авто',
  '/icons/flexibility.svg': 'Гнучкість',
  '/icons/green-card.svg': 'Зелена карта',
  '/icons/hand-coins.svg': 'Гроші в руці',
  '/icons/info.svg': 'Інформація',
  '/icons/information.svg': 'Інформація (коло)',
  '/icons/insurance-user.svg': 'Людина під захистом',
  '/icons/man-driving.svg': 'Водій',
  '/icons/safety.svg': 'Безпека',
  '/icons/sale.svg': 'Знижка',
  '/icons/save.svg': 'Заощадження',
  '/icons/security.svg': 'Захист',
  '/icons/service.svg': 'Сервіс',
  '/icons/tag-price.svg': 'Цінник',
  '/icons/thumb.svg': 'Вподобання',
}

/** An order card on the service page; no `id` = a new card. */
export type CardInput = { id?: number; title_ua: string; short_text: string; icon_url: string }

export type ServiceUpdate = {
  id: number
  title: string
  category_ua: string
  short_text: string
  full_text: string
  /** The full list of the page's cards; cards of this service missing from it are deleted. Absent = cards unchanged. */
  cards?: CardInput[]
}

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

  if (data.cards !== undefined) {
    const cards = validateCards(data.cards)
    if (typeof cards === 'string') return fail(cards)
    value.cards = cards
  }
  return { ok: true, value }
}

function validateCards(input: unknown): CardInput[] | string {
  if (!Array.isArray(input)) return 'Картки: невірний формат'
  if (input.length > CARD_LIMITS.count) return `Картки: не більше ${CARD_LIMITS.count}`
  const seen = new Set<number>()
  const cards: CardInput[] = []
  for (const [i, raw] of input.entries()) {
    const n = `Картка ${i + 1}`
    if (!isObject(raw)) return `${n}: невірний формат`
    const card = {} as CardInput
    if (raw.id !== undefined) {
      if (typeof raw.id !== 'number' || !Number.isInteger(raw.id) || raw.id <= 0 || seen.has(raw.id))
        return `${n}: невірний id`
      seen.add(raw.id)
      card.id = raw.id
    }
    for (const key of ['title_ua', 'short_text'] as const) {
      const label = key === 'title_ua' ? 'назва' : 'текст'
      if (typeof raw[key] !== 'string') return `${n}: ${label} має бути текстом`
      const text = (raw[key] as string).trim()
      if (text.length > CARD_LIMITS[key]) return `${n}: ${label} не довше ${CARD_LIMITS[key]} символів`
      if (/[<>]/.test(text)) return `${n}: символи < і > не дозволені`
      card[key] = text
    }
    if (!card.title_ua) return `${n}: назва обов'язкова`
    if (typeof raw.icon_url !== 'string' || !SERVICE_ICONS.includes(raw.icon_url))
      return `${n}: виберіть іконку зі списку`
    card.icon_url = raw.icon_url
    cards.push(card)
  }
  return cards
}
