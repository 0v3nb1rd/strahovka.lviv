import { notFound } from 'next/navigation'

import { getRelatedService, getServiceCatBySlug } from '@/lib/_actions/services'
import { requirePagePermission } from '@/lib/auth/session'
import { ServiceForm } from './ServiceForm'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

export default async function EditServicePage(props: Props) {
  const params = await props.params
  await requirePagePermission({ content: ['edit'] }, `/adm/services/${encodeURIComponent(params.slug)}/`)
  const { serviceCat, error } = await getServiceCatBySlug(params.slug)
  if (error) throw error
  if (!serviceCat) notFound()
  const related = await getRelatedService(serviceCat.id)
  if (related.error) throw related.error

  return (
    <ServiceForm
      id={serviceCat.id}
      slug={serviceCat.slug}
      imageUrl={serviceCat.image_url ?? ''}
      initial={{
        title: serviceCat.title,
        category_ua: serviceCat.category_ua ?? '',
        short_text: serviceCat.short_text ?? '',
        full_text: serviceCat.full_text ?? '',
        cards: (related.service ?? []).map((c) => ({
          id: c.id,
          title_ua: c.title_ua ?? '',
          short_text: c.short_text ?? '',
          icon_url: c.icon_url ?? '',
        })),
      }}
    />
  )
}
