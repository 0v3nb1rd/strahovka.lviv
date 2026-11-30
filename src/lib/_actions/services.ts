import { asc, eq } from 'drizzle-orm'

import { db } from '@/lib/db'
import { service, serviceCategory, type Service_category } from '@/db/schema'
import { sanitizeRich } from '@/lib/sanitize'
import type { ServiceUpdate } from '@/lib/validation/service'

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
    const rows = await db
      .select()
      .from(service)
      .where(eq(service.services_category_id, service_cat_id))
      .orderBy(asc(service.id))
    return { service: rows }
  } catch (error) {
    return { error }
  }
}

/**
 * Saves the four editable fields of a service category (the admin editor). Only these columns are
 * written; `full_text` is cleaned with `sanitizeRich`, the plain-text fields are stored as given
 * (validated by `validateServiceUpdate`). No row with this id → `{ notFound: true }`.
 */
export async function updateServiceCategory(
  v: ServiceUpdate
): Promise<{ serviceCat: Service_category } | { notFound: true } | { error: unknown }> {
  try {
    const [serviceCat] = await db
      .update(serviceCategory)
      .set({
        title: v.title,
        category_ua: v.category_ua,
        short_text: v.short_text,
        full_text: sanitizeRich(v.full_text),
      })
      .where(eq(serviceCategory.id, v.id))
      .returning()
    return serviceCat ? { serviceCat } : { notFound: true }
  } catch (error) {
    return { error }
  }
}
