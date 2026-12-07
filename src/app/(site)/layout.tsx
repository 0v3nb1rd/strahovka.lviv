import React from 'react'
import type { Metadata } from 'next'
import { Header, Footer } from '@/components'

import '@/styles/site.css'

type propType = {
  children: React.ReactNode
}

export const metadata: Metadata = {
  metadataBase: new URL('https://strahovka.lviv.ua'),
  title: 'Страхування в Україні | Страхування Львів | Страхування від кращих компаній',
  description:
    "Послуги Страхування Львів та Україна | Автострахування Страхування майна Страхування здоров'я Калькулятор розрахунку ціни тел 068 767 88 98; 063 744 12 89",
  other: {
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: '/favicons/favicon.ico',
    apple: [{ url: '/favicons/apple-icon.png' }],
  },
}

export default function RootLayout(props: propType) {
  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Header />
        {props.children}
        <Footer />
      </body>
    </html>
  )
}
