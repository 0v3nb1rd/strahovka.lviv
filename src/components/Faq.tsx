import { ChevronDownIcon } from 'lucide-react'

import { JsonLd } from './JsonLd'
import Badge from '@/components/Badge'

const questions = [
  {
    question: 'Що написати, щоб дізнатися вартість автоцивілки?',
    answer:
      'Вкажіть, для якого авто потрібен поліс і з якої дати він має діяти. Наприклад: «Хочу дізнатися вартість автоцивілки для Skoda Octavia 2018 року з 15 грудня». Якщо для розрахунку знадобляться додаткові дані, ми їх уточнимо.',
  },
  {
    question: 'Їду за кордон на авто. Що вказати в запиті про Зелену карту?',
    answer:
      'Напишіть, до яких країн плануєте їхати, коли вирушаєте й на який строк потрібен поліс. Якщо дата повернення ще невідома, так і зазначте.',
  },
  {
    question: 'Мій поліс скоро закінчується. Як його продовжити?',
    answer:
      'Зателефонуйте або напишіть нам, який у вас поліс і коли закінчується строк його дії. Цю дату можна знайти в чинному договорі.',
  },
  {
    question: 'Чи можна проконсультуватися дистанційно?',
    answer:
      'Так. Зателефонуйте, напишіть на електронну пошту або скористайтеся формою на цій сторінці. Якщо вам зручніше отримати відповідь поштою, зазначте це в повідомленні.',
  },
  {
    question: 'Як вас знайти в Пустомитах?',
    answer:
      'Якщо плануєте особистий візит, зателефонуйте за одним із номерів на цій сторінці, щоб уточнити місце та час зустрічі.',
  },
]

/**
 * Questions on /contacts/, each opens and closes on its own. Native <details>/<summary>: works
 * without JS, by keyboard (Enter/Space) and with screen readers (announced as expandable).
 */
// FAQPage: exactly the questions and answers shown below.
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
}

export default function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="contacts-faq-title"
      className="mb-14 scroll-mt-32 rounded-2xl bg-white p-6 shadow-md sm:p-14 md:mx-10"
    >
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-col items-center">
          <Badge variant="secondary" className="mb-3">
            Питання
          </Badge>
          <h2
            id="contacts-faq-title"
            className="text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl md:leading-tight"
          >
            Що варто знати перед зверненням
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {questions.map(({ question, answer }, i) => (
            <details
              key={question}
              // The first one open: shows that the questions expand, and its answer is visible at once.
              open={i === 0}
              className="group rounded-2xl border border-black/10 bg-[#f6f5f4] transition-colors open:bg-white open:shadow-md"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg font-semibold text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDownIcon
                  aria-hidden="true"
                  size={26}
                  className="shrink-0 text-primary group-open:rotate-180 motion-safe:transition-transform"
                />
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-gray-700">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
