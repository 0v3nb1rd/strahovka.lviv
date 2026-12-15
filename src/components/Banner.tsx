'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

import offer from '@/assets/img/autocivilka-offer.webp'
import { Button } from '@/components/ui/button'

const Modal = dynamic(() => import('@/components/Modal/Modal'), { ssr: false })

export default function Banner() {
  const [open, setOpen] = useState(false)

  return (
    <div className="banner">
      <Image
        src={offer}
        alt=""
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 1320px) 1300px, (min-width: 720px) 100vw, (min-width: 540px) 890px, 171vw"
      />
      <div className="relative px-[6%] pt-[46%] pb-12 text-center md:px-[5%] md:pt-[3%] md:pb-16 md:text-left lg:pb-20 2xl:pb-24">
        <h2 className="text-[8.5cqw] leading-none font-extrabold tracking-tight md:text-[4.15cqw]">
          <span className="mb-1 block text-[19cqw] leading-[0.96] font-black text-secondary md:text-[10cqw]">−7%</span>{' '}
          на автоцивілку
        </h2>
        <p className="mt-3 text-base leading-snug font-medium text-blue-50 xl:mt-4 xl:text-xl">
          Для поліцейських, медиків
          <br />і рятувальників ДСНС
        </p>
        <Button
          type="button"
          variant="secondary"
          size="cta"
          aria-haspopup="dialog"
          className="mt-5 h-13 w-full max-w-90 gap-4 text-base normal-case focus-visible:ring-white md:w-auto xl:mt-7 xl:h-14 xl:text-lg"
          onClick={() => setOpen(true)}
        >
          Отримати знижку
          <ArrowRight className="size-5" aria-hidden="true" />
        </Button>
      </div>
      <Modal
        open={open}
        title="Автоцивілка зі знижкою 7%"
        icon_url="/icons/man-driving.svg"
        onClose={() => setOpen(false)}
      />
    </div>
  )
}
