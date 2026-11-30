import { getServiceCat } from '@/lib/_actions/services'
import { ServiceList } from '@/components/Services'

export default async function ServicesPage() {
  const { serviceCat } = await getServiceCat()

  return (
    <>
      {/* The page heading for screen readers and search engines; the design has no visible one. */}
      <h1 className="sr-only">Страхові послуги</h1>
      <ServiceList serviceCat={serviceCat} />
    </>
  )
}
