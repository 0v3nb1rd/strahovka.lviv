import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getPosts } from '@/lib/_actions/blog'

import Banner from '@/components/Banner'
import CtaBlock from '@/components/Forms/CtaBlock'
import FeaturesSection from '@/components/Features'
import PromoSection from '@/components/PromoSection'
import ServiceCards from '@/components/ServiceCards/ServiceCards'
import Badge from '@/components/Badge'
import NewsList from '@/components/NewsList/NewsList'

import { Suspense } from 'react'
import Spinner from '@/components/Spinner'
import { buttonVariants } from '@/components/ui/button'
import SectionDivider from '@/components/SectionDivider'

export const metadata: Metadata = {
  title: 'Страхування у Львові: автоцивілка, Зелена карта, КАСКО | Strahovka.lviv',
  description:
    "Страхове агентство Strahovka.lviv: автоцивілка (ОСЦПВ), Зелена карта, КАСКО, страхування майна, життя й здоров'я. Львів, Пустомити й вся Україна.",
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const lastPosts = await getPosts({ limit: 3 })

  return (
    <main className="main pt-32">
      <section>
        <div className="container">
          {/* The page heading for screen readers and search engines; the banner is a picture. */}
          <h1 className="sr-only">Страхування у Львові: автоцивілка, Зелена карта, КАСКО</h1>
          <Banner />

          <div className="-mt-24">
            <div className="container">
              <ServiceCards />
            </div>
          </div>
        </div>
      </section>

      <section className="my-20">
        <div className="container">
          <div className="md:px-12">
            <div className="mx-auto w-full rounded-2xl ">
              <Image src="/icons/info-yellow.svg" width={40} height={40} className="m-auto mb-8 h-10 w-10" alt="" />
              <p className="m-auto w-full text-center text-lg text-gray-600 md:w-2/3 md:text-3xl">
                <span className="text-4xl font-bold text-brand">“</span>
                Поліс <strong>ОСАЦВ</strong> не захищає Ваш автомобіль. Він захищає інших учасників дорожнього руху,
                яким може бути завдано шкоди, якщо ви стали винуватцем ДТП.
                <span className="text-4xl font-bold text-brand">”</span>
              </p>
              <div className="mt-8 flex items-center justify-center">
                <div className="ml-2 flex items-center justify-center">
                  <Link href="/services/car-insurance#service" scroll={false} className={buttonVariants({ variant: 'outline', size: 'cta' })}>
                    Замовити автоцивілку
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="my-20">
        <FeaturesSection />
      </section>

      <section className="my-20">
        <div className="container">
          <SectionDivider><Image src="/icons/green-card.svg" width={40} height={40} className="h-10 w-10" alt="" /></SectionDivider>
          <div className="md:p-12">
            <div className="mx-auto w-full rounded-2xl ">
              <p className="m-auto w-full text-center text-lg text-gray-600 md:w-2/3 md:text-3xl">
                <span className="text-4xl font-bold text-brand">“</span>
                <strong>Зелена карта</strong> — це поліс обов’язкового страхування цивільної відповідальності
                автовласників, які в’їжджають на своєму авто на територію країн-учасниць міжнародної системи Зелена
                карта
                <span className="text-4xl font-bold text-brand">”</span>
              </p>
              <div className="mt-8 flex items-center justify-center">
                <div className="ml-2 flex items-center justify-center">
                  <Link href="/services/car-insurance#service" scroll={false} className={buttonVariants({ variant: 'outline', size: 'cta' })}>
                    Замовити Зелену карту
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <SectionDivider />
        </div>
      </section>

      <section className="my-20">
        <div className="container space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="">
              <Badge variant="secondary">
                Останні статті
              </Badge>
              <h2 className="mt-4 pl-4 text-2xl font-bold text-gray-900 md:text-4xl">
                Тут ви можете ознайомитись з новинами, <br className="lg:block" /> та порадами
              </h2>
            </div>
            <Link href="/blog/" className={buttonVariants({ size: 'cta' })}>
              Усі статті
            </Link>
          </div>

          <div className="mt-16">
            <Suspense fallback={<Spinner />}>
              <NewsList maxLength={3} newsData={lastPosts} />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="my-20">
        <div className="container">
          <SectionDivider><Image src="/icons/safety.svg" width={40} height={40} className="h-10 w-10" alt="" /></SectionDivider>
          <div className="md:p-12">
            <div className="mx-auto w-full rounded-2xl ">
              <p className="m-auto w-full text-center text-lg text-gray-600 md:w-2/3 md:text-3xl">
                <span className="text-4xl font-bold text-brand">“</span>
                Поліс <strong>КАСКО</strong> захищає Ваш автомобіль практично від будь-яких неприємностей, які можуть з
                ним статися на стоянці або в дорозі. Усі непередбачені витрати, пов’язані з Вашим авто, він зводить
                практично до нуля.
                <span className="text-4xl font-bold text-brand">”</span>
              </p>
              <div className="mt-8 flex items-center justify-center">
                <div className="ml-2 flex items-center justify-center">
                  <Link href="/services/car-insurance#service" scroll={false} className={buttonVariants({ variant: 'outline', size: 'cta' })}>
                    Замовити КАСКО
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <SectionDivider />
        </div>
      </section>

      <section className="my-20">
        <div className="container">
          <div className="flex justify-center">
            <CtaBlock />
          </div>
        </div>
      </section>
    </main>
  )
}
