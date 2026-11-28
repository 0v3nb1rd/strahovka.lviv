import type { Service_category } from '@/db/schema'

import Service from './Service'

interface Props {
  serviceCat?: Service_category[]
  maxLength?: number
  isAdm?: boolean
}

// The page fetches the categories before rendering and `Service` does not suspend, so no
// Suspense boundary here: a loading state belongs in the route's loading.tsx.
export function ServiceList({ serviceCat, isAdm }: Props) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:gap-8 xl:grid-cols-3">
      {serviceCat?.map((service: Service_category) => (
        <li key={service.id}>
          <Service service={service} isAdm={isAdm} />
        </li>
      ))}
    </ul>
  )
}
