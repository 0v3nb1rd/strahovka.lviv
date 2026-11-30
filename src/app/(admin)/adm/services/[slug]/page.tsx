import { notFound } from 'next/navigation'

import { getServiceCatBySlug } from '@/lib/_actions/services'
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
      }}
    />
  )
}
