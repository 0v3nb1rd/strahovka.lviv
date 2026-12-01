import { revalidatePath } from 'next/cache'

import { requirePermission } from '@/lib/auth/session'
import { updateServiceCategory } from '@/lib/_actions/services'
import { validateServiceUpdate } from '@/lib/validation/service'

// Service category editor (`/adm/services/[slug]/`): title, badge, short and full text, and the
// page's order cards (name, text, icon). Only these fields are written, whatever else the body
// carries (slug, images…).
export async function POST(request: Request) {
  const guard = await requirePermission(request, { content: ['edit'] })
  if ('response' in guard) return guard.response

  const body = await request.json().catch(() => null)
  const parsed = validateServiceUpdate(body)
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const result = await updateServiceCategory(parsed.value)
  if ('notFound' in result) return Response.json({ error: 'Не знайдено' }, { status: 404 })
  if ('foreignCard' in result) return Response.json({ error: 'Картка не належить цій послузі' }, { status: 400 })
  if ('error' in result) return Response.json({ error: 'Не вдалося зберегти' }, { status: 500 })

  const { title, category_ua, short_text, full_text, slug } = result.serviceCat
  // The public pages are static (built once); refresh the ones that show these fields.
  revalidatePath(`/services/${slug}/`)
  revalidatePath('/services/')
  return Response.json({ title, category_ua, short_text, full_text, slug, cards: result.cards })
}
