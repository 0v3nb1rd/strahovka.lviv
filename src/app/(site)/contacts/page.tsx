import { PhoneCallIcon, MailIcon, MapPinIcon } from 'lucide-react'
import PhoneList from '@/components/PhoneList'

import { Team } from '@/components'
import type { Metadata } from 'next'

import ContactForm from '@/components/Forms/ContactForm'
import siteConfig from '@/config/site'
import Faq from '@/components/Faq'
import Badge from '@/components/Badge'

// import { AuthRequiredError } from '@/lib/exceptions'

// const session = null

export const metadata: Metadata = {
  title: 'Контакти | Strahovka.lviv',
  description:
    'Телефони, email і адреса страхового агентства Strahovka.lviv (Пустомити, Львівська область). Зателефонуйте або напишіть нам через форму.',
  alternates: { canonical: '/contacts/' },
}

export default function ContactsPage() {
  // if (!session) throw new AuthRequiredError()

  return (
    <main className="main main--contacts pt-32">
      <div className="container mx-auto">
        <section className="mb-14 mt-2 rounded-2xl bg-white p-6 shadow-md sm:p-14 md:mx-10">
          <div className="flex flex-col gap-8">
            <div className="title mx-auto max-w-2xl">
              <div className="flex flex-col items-center">
                <Badge variant="secondary" className="mb-3">
                  Контакти
                </Badge>
                <h1 className="mb-2 max-w-2xl text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl md:leading-tight">
                  Зв’яжіться з нами
                </h1>
                <p className="text-center text-lg font-semibold text-black/60">
                  Потрібно підібрати поліс, продовжити страхування чи уточнити умови чинного договору? Зателефонуйте або
                  напишіть нам.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-around gap-12 xl:flex-row xl:gap-0">
              <ul className="title flex w-full flex-col gap-6 md:gap-12 xl:w-[40%]">
                <li>
                  <div className="flex items-center gap-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white  shadow-2xl shadow-primary/50 md:h-[72px] md:w-[72px]">
                      <PhoneCallIcon size={34} />
                    </div>
                    <span className="flex flex-col">
                      <span className="font-medium text-black/60">Телефон:</span>

                      <PhoneList />
                    </span>
                  </div>
                </li>

                <li>
                  <div className="flex items-center gap-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#80ed99] shadow-2xl shadow-[#80ed99]/80 md:h-[72px] md:w-[72px]">
                      <MailIcon size={34} />
                    </div>
                    <span className="flex flex-col">
                      <span className="font-medium text-black/60">Електронна пошта:</span>
                      <a className="font-bold leading-6" href={`mailto:${siteConfig.contacts.email}`}>
                        {siteConfig.contacts.email}
                      </a>
                    </span>
                  </div>
                </li>

                <li>
                  <div className="flex items-center gap-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary shadow-2xl shadow-secondary/50 md:h-[72px] md:w-[72px] ">
                      <MapPinIcon size={34} />
                    </div>
                    <span className="flex flex-col">
                      <span className="text-lg font-medium text-black/60">Адреса:</span>
                      <span className="whitespace-pre-line font-bold leading-6">{siteConfig.contacts.address}</span>
                    </span>
                  </div>
                </li>
              </ul>

              <div id="contact-form" className="w-full scroll-mt-32 xl:w-[40%]">
                <ContactForm className="w-full" />
              </div>
            </div>
          </div>
        </section>

        <Faq />

        <div className="container mx-auto flex justify-center ">
          <div className="flex flex-col items-center">
            <h2 id="team" className="scroll-mt-32 pb-6 text-center text-3xl font-extrabold text-gray-800 xl:text-4xl">
              Наша команда
            </h2>
          </div>
        </div>

        <section>
          <Team />
        </section>
      </div>
    </main>
  )
}
