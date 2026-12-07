import { getServiceCat } from '@/lib/_actions/services'
import { requirePagePermission } from '@/lib/auth/session'
import { ServiceAdminList } from './ServiceAdminList'

export const dynamic = 'force-dynamic'

export default async function ServicePage() {
  await requirePagePermission({ content: ['edit'] }, '/adm/services/')
  const { serviceCat } = await getServiceCat()

  return (
    <section className="p-4">
      <div className="container">
        <div className="title">
          <h1 className="text-lg font-bold">Послуги</h1>
          <p className="text-sm text-gray-600">Натисніть на послугу, щоб редагувати її сторінку.</p>
        </div>
        <div className="flex w-full flex-col">
          <div className="divider"></div>
        </div>
        <ServiceAdminList serviceCat={serviceCat} />
      </div>
    </section>
  )
}
