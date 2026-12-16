import { PageHeader } from '@ovbi/cms/admin/ui'

import { getServiceCat } from '@/lib/_actions/services'
import { cms } from '@/lib/cms'
import { ServiceAdminList } from './ServiceAdminList'

export const dynamic = 'force-dynamic'

export default async function ServicesPage() {
  await cms.requirePagePermission({ service: ['edit'] }, '/adm/services/')
  const { serviceCat } = await getServiceCat()

  return (
    <>
      <PageHeader title="Послуги" description="Натисніть на послугу, щоб редагувати її сторінку." />
      <ServiceAdminList serviceCat={serviceCat} />
    </>
  )
}
