'use client'

import { CARD_LIMITS, SERVICE_ICONS, SERVICE_ICON_LABELS, type CardInput } from '@/lib/validation/service'

/** A card in the form; `key` keeps React rows stable while cards are added and removed. */
export type CardDraft = CardInput & { key: string }

export const toDraft = (c: CardInput): CardDraft => ({ ...c, key: c.id ? `c${c.id}` : crypto.randomUUID() })
export const fromDraft = ({ key: _key, ...c }: CardDraft): CardInput => c

/**
 * The order cards shown under the service page text («… замовити:»). Each card: name, short text,
 * icon from public/icons. Removing or adding takes effect on «Зберегти».
 */
export function CardsEditor({
  cards,
  onChange,
  readOnly,
}: {
  cards: CardDraft[]
  onChange: (cards: CardDraft[]) => void
  readOnly: boolean
}) {
  const update = (key: string, patch: Partial<CardInput>) =>
    onChange(cards.map((c) => (c.key === key ? { ...c, ...patch } : c)))
  const input = 'input-bordered input input-sm w-full'

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-semibold">Картки замовлення</legend>
      <p className="text-xs text-gray-500">
        Під текстом сторінки, з кнопкою «Замовити». Порожньо — блоку на сторінці немає.
      </p>
      {cards.map((card, i) => (
        <div key={card.key} className="flex flex-col gap-2 rounded-2xl border border-black/10 bg-white p-3 sm:flex-row">
          <div className="flex shrink-0 items-start gap-2 sm:w-56 sm:flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of a local svg */}
            <img src={card.icon_url} alt="" width={40} height={40} className="h-10 w-10" />
            <label className="flex w-full flex-col gap-1 text-xs">
              <span>Іконка</span>
              <select
                className="select-bordered select select-sm w-full"
                value={card.icon_url}
                aria-disabled={readOnly}
                onChange={(e) => !readOnly && update(card.key, { icon_url: e.target.value })}
              >
                {SERVICE_ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {SERVICE_ICON_LABELS[icon] ?? icon}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex grow flex-col gap-2">
            <label className="flex flex-col gap-1 text-xs">
              <span>Назва картки {i + 1}</span>
              <input
                className={input}
                required
                maxLength={CARD_LIMITS.title_ua}
                value={card.title_ua}
                readOnly={readOnly}
                onChange={(e) => update(card.key, { title_ua: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span>Текст</span>
              <input
                className={input}
                maxLength={CARD_LIMITS.short_text}
                value={card.short_text}
                readOnly={readOnly}
                onChange={(e) => update(card.key, { short_text: e.target.value })}
              />
            </label>
          </div>
          <button
            type="button"
            className="btn-ghost btn-sm btn self-end text-red-700"
            aria-disabled={readOnly}
            onClick={() => !readOnly && onChange(cards.filter((c) => c.key !== card.key))}
          >
            Видалити<span className="sr-only">{` картку «${card.title_ua || i + 1}»`}</span>
          </button>
        </div>
      ))}
      {cards.length < CARD_LIMITS.count && (
        <button
          type="button"
          className="btn-outline btn-sm btn self-start"
          aria-disabled={readOnly}
          onClick={() =>
            !readOnly && onChange([...cards, toDraft({ title_ua: '', short_text: '', icon_url: SERVICE_ICONS[0] })])
          }
        >
          Додати картку
        </button>
      )}
    </fieldset>
  )
}
