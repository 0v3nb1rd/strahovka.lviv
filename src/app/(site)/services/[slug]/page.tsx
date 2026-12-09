import { notFound } from 'next/navigation'

import { getRelatedService, getServiceCatBySlug } from '@/lib/_actions/services'
import { sanitizeInline, sanitizeRich, toPlainText } from '@/lib/sanitize'
import { absoluteUrl, organization } from '@/lib/jsonld'

import Image from 'next/image'
import Link from 'next/link'
import BlurImage from '@/components/Blur-image'
import ServiceCards from '@/components/ServiceCards/ServiceCards'
import { Suspense } from 'react'
import Spinner from '@/components/Spinner'
import Badge, { badgeClassName } from '@/components/Badge'
import UpdatedDate from '@/components/UpdatedDate'
import Breadcrumbs from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { buttonVariants } from '@/components/ui/button'
import SectionDivider from '@/components/SectionDivider'
import { cn } from '@/lib/utils'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function NewPage(props: Props) {
  const params = await props.params
  const { serviceCat, error } = await getServiceCatBySlug(params.slug)
  if (error) throw error
  // loading.tsx streams the page, so this answers 200 with the not-found page and a noindex meta
  // tag (same as the blog), not an HTTP 404.
  if (!serviceCat) notFound()
  const { service } = await getRelatedService(serviceCat.id)

  const title = toPlainText(serviceCat.title)
  const path = `/services/${serviceCat.slug}/`
  // Service markup from what the page shows; description = the meta description (layout.tsx).
  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: title,
    description: toPlainText(serviceCat.short_text) || undefined,
    serviceType: toPlainText(serviceCat.category_ua) || undefined,
    image: serviceCat.image_url ? absoluteUrl(serviceCat.image_url) : undefined,
    url: absoluteUrl(path),
    provider: organization,
  }

  return (
    <section className="relative rounded-2xl bg-white p-14 pb-20 shadow-md md:mx-10">
      <JsonLd data={serviceJsonLd} />
      {/* Clear of the close button in the top right corner. */}
      <Breadcrumbs
        className="mb-8 pr-12"
        items={[
          { name: 'Головна', path: '/' },
          { name: 'Послуги', path: '/services/' },
          { name: title, path },
        ]}
      />
      {/* Back to the list; the tooltip repeats the name for mouse users (the link is labelled). */}
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href="/services/"
              aria-label="Назад до всіх послуг"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'icon-lg' }),
                'absolute top-4 right-4 size-12 rounded-full text-primary hover:border-transparent hover:bg-primary hover:text-primary-foreground'
              )}
            />
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </TooltipTrigger>
        <TooltipContent side="left">Назад до всіх послуг</TooltipContent>
      </Tooltip>

      <div className="flex flex-col gap-8">
        <div className="title mx-auto w-2xl max-w-full">
          <div className="flex flex-col items-center">
            <span
              className={badgeClassName({ variant: 'secondary', className: 'mb-3' })}
              dangerouslySetInnerHTML={{ __html: sanitizeInline(serviceCat?.category_ua) }}
            />
            <h1
              className="mb-2 max-w-2xl text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl md:leading-tight"
              dangerouslySetInnerHTML={{ __html: sanitizeInline(serviceCat?.title) }}
            />
          </div>
        </div>

        <div className="relative h-52 overflow-hidden  rounded-2xl sm:h-64 md:h-[480px]">
          <BlurImage
            src={`${serviceCat?.image_url}`}
            className="object-cover"
            alt={toPlainText(serviceCat.title)}
            fill
            // The page's LCP image (Next 16: `priority` is deprecated).
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>

        <div
          className="content mx-auto max-w-[840px] text-lg text-black/60"
          dangerouslySetInnerHTML={{ __html: sanitizeRich(serviceCat?.full_text) }}
        />
        {serviceCat.updated_at && <UpdatedDate date={serviceCat.updated_at} className="mx-auto w-full max-w-[840px]" />}

        {Boolean(service?.length) && (
          <Suspense fallback={<Spinner />}>
            <SectionDivider>
              <Image src="/icons/service.svg" width={40} height={40} alt="" className="h-10 w-10" />
            </SectionDivider>
            <div id="service">
              <h2 className="text-center text-2xl font-bold text-gray-600 md:text-3xl">
                {serviceCat?.title} замовити:
              </h2>
            </div>
            <ServiceCards service={service} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
