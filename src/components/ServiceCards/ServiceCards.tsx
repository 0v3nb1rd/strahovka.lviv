'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

import Card from './Card'
import type { ServiceCard } from '@/db/schema'

const Modal = dynamic(() => import('@/components/Modal/Modal'), { ssr: false })

const serviceData = {
  top: [
    {
      id: 1,
      title: 'Autocivilka',
      title_ua: 'Автоцивілка',
      short_text: 'Безпека вашого авто та грошей.',
      icon_url: '/icons/man-driving.svg',
      slug: 'autocivilka',
    },
    {
      id: 2,
      title: 'Green card',
      title_ua: 'Зелена карта',
      short_text: 'Комфортні подорожі за кордоном.',
      icon_url: '/icons/car-new.svg',
      slug: 'green-card',
    },
    {
      id: 3,
      title: 'KASKO',
      title_ua: 'КАСКО',
      short_text: 'Захистіть свій автомобіль від будь-яких небезпек.',
      icon_url: '/icons/insurance-user.svg',
      slug: 'kasko',
    },
  ],
}

export default function ServiceCards({ service }: { service?: ServiceCard[] }) {
  const [modal, setModal] = useState<any>({
    on: false,
    title: 'Замовити послугу',
    desc: '',
  })

  // The modal's title is the service name: it heads the form and goes into the lead
  // («послуга» in Telegram and the email), so the agency knows what was ordered.
  const handleClick = (obj: any) => {
    setModal({ ...modal, ...obj, title: obj.title_ua || 'Замовити послугу', on: true })
  }

  const handleClose = () => {
    setModal({ ...modal, on: false })
  }

  if (service) {
    return (
      <div>
        <ul className="flex flex-wrap items-stretch justify-center gap-4">
          {service.map((card) => (
            <li key={card.id} className="flex">
              {/* Under the page's «… замовити:» heading (h2). */}
              <Card {...card} heading="h3" onClick={(obj: any) => handleClick(obj)} />
            </li>
          ))}
        </ul>
        <Modal
          variant="sm"
          icon_url={modal.icon_url}
          title={modal.title}
          checked={modal.on}
          onClose={handleClose}
        />
      </div>
    )
  }
  return (
    <div>
      {/* Cards stretch to the tallest one in the row (equal height). */}
      <ul className="flex flex-wrap justify-center gap-2 max-lg:flex-col lg:items-stretch lg:gap-4">
        {serviceData.top.map((card) => (
          <li key={card.id} className="flex">
            <Card {...card} onClick={(obj: any) => handleClick(obj)} />
          </li>
        ))}
      </ul>
      <Modal
        variant="sm"
        icon_url={modal.icon_url}
        title={modal.title}
        checked={modal.on}
        onClose={handleClose}
      />
    </div>
  )
}
