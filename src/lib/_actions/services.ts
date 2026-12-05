import { randomUUID } from 'node:crypto'
import { and, asc, eq, notInArray, sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import { service, serviceCategory, type ServiceCard, type Service_category } from '@/db/schema'
import { sanitizeRich } from '@/lib/sanitize'
import { slugify } from '@/lib/slug'
import type { CardInput, ServiceUpdate } from '@/lib/validation/service'
import { updatedAtIfChanged } from './updated-at'

export async function getServiceCat() {
  try {
    const serviceCat = await db.select().from(serviceCategory).orderBy(asc(serviceCategory.id))
    return { serviceCat }
  } catch (error) {
    return { error }
  }
}
export async function getServiceCatBySlug(slug: string) {
  try {
    const [serviceCat = null] = await db.select().from(serviceCategory).where(eq(serviceCategory.slug, slug)).limit(1)
    return { serviceCat }
  } catch (error) {
    return { error }
  }
}
export async function getRelatedService(service_cat_id: number) {
  try {
    const rows: ServiceCard[] = await db
      .select({
        id: service.id,
        title_ua: service.title_ua,
        short_text: service.short_text,
        icon_url: service.icon_url,
      })
      .from(service)
      .where(eq(service.services_category_id, service_cat_id))
      .orderBy(asc(service.id))
    return { service: rows }
  } catch (error) {
    return { error }
  }
}

/** Service pages for sitemap.xml: slug and the date of the last edit in the admin. */
export async function getServiceSitemapEntries() {
  try {
    const entries = await db
      .select({ slug: serviceCategory.slug, updated_at: serviceCategory.updated_at })
      .from(serviceCategory)
      .orderBy(asc(serviceCategory.id))
    return { entries }
  } catch (error) {
    return { error }
  }
}

/** Cards of a service page in display order (same order as getRelatedService). */
const cardsOf = (categoryId: number) =>
  db
    .select({ id: service.id, title_ua: service.title_ua, short_text: service.short_text, icon_url: service.icon_url })
    .from(service)
    .where(eq(service.services_category_id, categoryId))
    .orderBy(asc(service.id))

// The submitted card list differs from the stored one (added, removed or edited cards; the order is
// not stored). Absent list = cards untouched.
function cardsChanged(current: ServiceCard[], next: CardInput[] | undefined) {
  if (!next) return false
  if (next.length !== current.length) return true
  const byId = new Map(current.map((c) => [c.id, c]))
  return next.some((c) => {
    const old = c.id === undefined ? undefined : byId.get(c.id)
    return !old || old.title_ua !== c.title_ua || (old.short_text ?? '') !== c.short_text || old.icon_url !== c.icon_url
  })
}

/**
 * Saves the four editable fields of a service category and, when `cards` is given, its order cards
 * (the admin editor): cards with an id are updated, new ones inserted, this page's cards missing
 * from the list deleted — in one `db.batch`, all or nothing. Only these columns are written;
 * `full_text` is cleaned with `sanitizeRich`, plain-text fields are stored as given (validated by
 * `validateServiceUpdate`). No such category → `{ notFound }`; a card id of another page →
 * `{ foreignCard }`.
 */
export async function updateServiceCategory(
  v: ServiceUpdate
): Promise<
  | { serviceCat: Service_category; cards: ServiceCard[] }
  | { notFound: true }
  | { foreignCard: true }
  | { error: unknown }
> {
  try {
    const [[exists], current] = await db.batch([
      db.select({ id: serviceCategory.id }).from(serviceCategory).where(eq(serviceCategory.id, v.id)),
      cardsOf(v.id),
    ])
    if (!exists) return { notFound: true }
    const own = new Set(current.map((c) => c.id))
    if (v.cards?.some((c) => c.id !== undefined && !own.has(c.id))) return { foreignCard: true }

    const fields = {
      title: v.title,
      category_ua: v.category_ua,
      short_text: v.short_text,
      full_text: sanitizeRich(v.full_text),
    }
    const updateCategory = db
      .update(serviceCategory)
      .set({
        ...fields,
        // Moves only on a real change of the fields or of the cards (they are part of the page).
        updated_at: updatedAtIfChanged(
          (Object.keys(fields) as (keyof typeof fields)[]).map((k) => [serviceCategory[k], fields[k]]),
          serviceCategory.updated_at,
          cardsChanged(current, v.cards)
        ),
      })
      .where(eq(serviceCategory.id, v.id))
      .returning()

    const cardWrites = []
    if (v.cards) {
      const kept = v.cards.flatMap((c) => (c.id ? [c.id] : []))
      cardWrites.push(
        db
          .delete(service)
          .where(
            kept.length
              ? and(eq(service.services_category_id, v.id), notInArray(service.id, kept))
              : eq(service.services_category_id, v.id)
          )
      )
      for (const c of v.cards) {
        const fields = { title_ua: c.title_ua, short_text: c.short_text, icon_url: c.icon_url }
        cardWrites.push(
          c.id
            ? db
                .update(service)
                .set(fields)
                .where(and(eq(service.id, c.id), eq(service.services_category_id, v.id)))
            : db.insert(service).values({
                ...fields,
                // `title` and `slug` are required and unique-slugged but shown nowhere: derive them.
                title: c.title_ua,
                slug: `${slugify(c.title_ua) || 'card'}-${randomUUID().slice(0, 8)}`,
                services_category_id: v.id,
              })
        )
      }
    }

    const [[serviceCat], ...rest] = await db.batch([updateCategory, ...cardWrites, cardsOf(v.id)])
    const cards = rest[rest.length - 1] as ServiceCard[]
    return serviceCat ? { serviceCat, cards } : { notFound: true }
  } catch (error) {
    return { error }
  }
}
