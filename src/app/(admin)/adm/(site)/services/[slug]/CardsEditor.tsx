'use client'

import { Button, Field, Input, Select, Text } from '@ovbi/cms/admin/ui'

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

  return (
    <fieldset className="ovbi:flex ovbi:flex-col ovbi:gap-3">
      <legend className="ovbi:mb-1 ovbi:text-sm ovbi:font-medium ovbi:text-zinc-800">Картки замовлення</legend>
      <Text tone="muted" size="xs">
        Під текстом сторінки, з кнопкою «Замовити». Порожньо — блоку на сторінці немає.
      </Text>
      {cards.map((card, i) => (
        <div
          key={card.key}
          className="ovbi:flex ovbi:flex-col ovbi:gap-3 ovbi:rounded-ui ovbi:border ovbi:border-zinc-200 ovbi:bg-white ovbi:p-4 ovbi:sm:flex-row"
        >
          <div className="ovbi:flex ovbi:shrink-0 ovbi:items-start ovbi:gap-3 ovbi:sm:w-56 ovbi:sm:flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of a local svg */}
            <img src={card.icon_url} alt="" width={40} height={40} className="ovbi:size-10" />
            <Field label="Іконка" className="ovbi:w-full">
              {(p) => (
                <Select
                  {...p}
                  value={card.icon_url}
                  aria-disabled={readOnly}
                  onChange={(e) => !readOnly && update(card.key, { icon_url: e.target.value })}
                >
                  {SERVICE_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {SERVICE_ICON_LABELS[icon] ?? icon}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <div className="ovbi:flex ovbi:grow ovbi:flex-col ovbi:gap-3">
            <Field label={`Назва картки ${i + 1}`}>
              {(p) => (
                <Input
                  {...p}
                  required
                  maxLength={CARD_LIMITS.title_ua}
                  value={card.title_ua}
                  readOnly={readOnly}
                  onChange={(e) => update(card.key, { title_ua: e.target.value })}
                />
              )}
            </Field>
            <Field label="Текст">
              {(p) => (
                <Input
                  {...p}
                  maxLength={CARD_LIMITS.short_text}
                  value={card.short_text}
                  readOnly={readOnly}
                  onChange={(e) => update(card.key, { short_text: e.target.value })}
                />
              )}
            </Field>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="ovbi:self-end ovbi:text-red-700"
            aria-disabled={readOnly}
            onClick={() => !readOnly && onChange(cards.filter((c) => c.key !== card.key))}
          >
            Видалити<span className="ovbi:sr-only">{` картку «${card.title_ua || i + 1}»`}</span>
          </Button>
        </div>
      ))}
      {cards.length < CARD_LIMITS.count && (
        <Button
          variant="secondary"
          size="sm"
          className="ovbi:self-start"
          aria-disabled={readOnly}
          onClick={() =>
            !readOnly && onChange([...cards, toDraft({ title_ua: '', short_text: '', icon_url: SERVICE_ICONS[0] })])
          }
        >
          Додати картку
        </Button>
      )}
    </fieldset>
  )
}
