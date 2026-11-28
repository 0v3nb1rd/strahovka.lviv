import { getServiceCatBySlug, updateServiceCat } from '@/lib/_actions/services'

import Image from 'next/image'
import Link from 'next/link'

import NoSSRWrapper from '@/components/NoSSRWrapper'
import { EditorService } from '@/components/Editor/EditorService'
import { requirePagePermission } from '@/lib/auth/session'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

export default async function NewPage(props: Props) {
  const params = await props.params
  await requirePagePermission({ content: ['edit'] }, `/adm/services/${encodeURIComponent(params.slug)}/`)
  const { serviceCat } = await getServiceCatBySlug(params.slug)

  if (!serviceCat) {
    return <h2>Data is not loading</h2>
  }
  return (
    <NoSSRWrapper>
      <EditorService serviceCat={serviceCat} />
    </NoSSRWrapper>
  )
}
