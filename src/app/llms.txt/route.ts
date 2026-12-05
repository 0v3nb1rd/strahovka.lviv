// /llms.txt (llmstxt.org): a Markdown summary of the site for AI assistants. Only facts the site
// itself states, from the same sources as the pages: contacts from config/site.ts, services and
// published articles from the DB. Links are absolute, on the canonical host.
import siteConfig from '@/config/site'
import { getPosts } from '@/lib/_actions/blog'
import { getServiceCat } from '@/lib/_actions/services'
import { postPath } from '@/lib/blog-url'
import { absoluteUrl } from '@/lib/jsonld'
import { toPlainText } from '@/lib/sanitize'

// Read on request, like sitemap.xml: a change in the admin shows up without a rebuild.
export const dynamic = 'force-dynamic'

// +380687678898 → +380 68 767 88 98
const phone = (p: string) => p.replace(/^\+380(\d{2})(\d{3})(\d{2})(\d{2})$/, '+380 $1 $2 $3 $4')

// One line of a Markdown list: no line breaks inside, nothing that reads as Markdown syntax.
const oneLine = (s: string) =>
  s
    .replace(/\s+/g, ' ')
    .replace(/([[\]])/g, '\\$1')
    .trim()

export async function GET() {
  const [services, posts] = await Promise.all([getServiceCat(), getPosts()])
  if ('error' in services) return new Response('Service unavailable', { status: 503 })

  const { phones, email, address } = siteConfig.contacts
  const carInsurance = services.serviceCat?.find((s) => s.slug === 'car-insurance')

  const lines = [
    '# Strahovka.lviv — страхове агентство',
    '',
    '> Страхове агентство в Пустомитах (Львівська область): автоцивілка (ОСЦПВ), Зелена карта, КАСКО, страхування майна, життя й здоров’я, туристів, бізнесу, відповідальності й домашніх тварин. Клієнти зі Львова, Пустомитів і всієї України.',
    '',
    `- Сайт: ${absoluteUrl('/')}`,
    `- Телефони: ${phones.map(phone).join(', ')}`,
    `- Email: ${email}`,
    `- Адреса: ${oneLine(address)}; про особистий візит — домовитися телефоном`,
    '',
    '## Послуги',
    '',
    ...(services.serviceCat ?? []).map((s) => {
      const about = [toPlainText(s.category_ua), toPlainText(s.short_text)].filter(Boolean).join('. ')
      return `- [${oneLine(toPlainText(s.title))}](${absoluteUrl(`/services/${s.slug}/`)})${
        about ? `: ${oneLine(about)}` : ''
      }`
    }),
    '',
    '## Як замовити',
    '',
    ...(carInsurance
      ? [
          `- Автоцивілка, Зелена карта, КАСКО: кнопка «Замовити» на картці полісу на сторінці [${oneLine(
            toPlainText(carInsurance.title)
          )}](${absoluteUrl('/services/car-insurance/')}) — форма з ім’ям і телефоном.`,
        ]
      : []),
    `- Будь-яке питання чи інша послуга: [форма на сторінці контактів](${absoluteUrl(
      '/contacts/#contact-form'
    )}) — достатньо телефону або email.`,
    `- Або зателефонувати: ${phones.map(phone).join(', ')}.`,
    `- [Часті запитання](${absoluteUrl(
      '/contacts/#faq'
    )}): що написати для розрахунку автоцивілки, Зелена карта, продовження полісу, дистанційна консультація.`,
    '',
    '## Статті',
    '',
    ...posts.map((p) => {
      const about = toPlainText(p.short_text)
      return `- [${oneLine(toPlainText(p.title))}](${absoluteUrl(postPath(p.category ?? 'news', p.slug))})${
        about ? `: ${oneLine(about)}` : ''
      }`
    }),
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
