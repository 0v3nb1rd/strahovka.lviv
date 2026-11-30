import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Страхові послуги | Strahovka.lviv',
  description:
    "Страхування авто, майна, життя й здоров'я, туристів, бізнесу, відповідальності й домашніх тварин у Львові та по Україні. Страхове агентство Strahovka.lviv.",
  alternates: { canonical: '/services/' },
}

export default function ServiceLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="main main--services pt-32">
      <div className="container mx-auto">
        <div className="mb-16 mt-2">{children}</div>
      </div>
    </main>
  )
}
