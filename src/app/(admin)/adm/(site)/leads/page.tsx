import {
  Badge,
  buttonVariants,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  TextLink,
} from '@ovbi/cms/admin/ui'
import Link from 'next/link'

import type { LeadStatus } from '@/db/schema'
import { cms } from '@/lib/cms'
import { currentEnv, LEAD_ENVS, LeadPayload, listLeads } from '@/lib/leads'
import RetryButton from './RetryButton'

export const dynamic = 'force-dynamic'

const TYPE_LABEL = { service: 'Послуга', contacts: 'Контакти', subscribe: 'Підписка' } as const
const STATUS_LABEL: Record<LeadStatus, string> = { new: 'нова', delivered: 'доставлено', failed: 'не доставлено' }
const STATUS_TONE = { new: 'warning', delivered: 'success', failed: 'danger' } as const satisfies Record<
  LeadStatus,
  string
>

const formatDate = (d: Date) =>
  d.toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', dateStyle: 'short', timeStyle: 'short' })

type SearchParams = { env?: string; status?: string }

export default async function LeadsPage(props: { searchParams: Promise<SearchParams> }) {
  await cms.requirePagePermission({ lead: ['view'] }, '/adm/leads/')
  const searchParams = await props.searchParams
  // Default: leads of this deployment's environment, so test leads stay out of sight on production.
  const env =
    searchParams.env === 'all' || LEAD_ENVS.includes(searchParams.env as never) ? searchParams.env! : currentEnv()
  const status =
    searchParams.status && searchParams.status in STATUS_LABEL ? (searchParams.status as LeadStatus) : undefined
  const leads = await listLeads({ env, status })

  const href = (p: SearchParams) => {
    const q = new URLSearchParams({ env, ...(status ? { status } : {}), ...p } as Record<string, string>)
    if (!q.get('status')) q.delete('status')
    return `/adm/leads/?${q}`
  }
  const filter = (to: string, active: boolean, label: string) => (
    <Link
      key={to}
      href={to}
      aria-current={active ? 'page' : undefined}
      className={buttonVariants({ variant: active ? 'primary' : 'ghost', size: 'sm' })}
    >
      {label}
    </Link>
  )

  return (
    <>
      <PageHeader title="Заявки" />
      <nav aria-label="Фільтри" className="ovbi:mb-4 ovbi:flex ovbi:flex-wrap ovbi:items-center ovbi:gap-2">
        {[...LEAD_ENVS, 'all'].map((e) => filter(href({ env: e }), e === env, e === 'all' ? 'усі середовища' : e))}
        <span className="ovbi:mx-2 ovbi:self-stretch ovbi:border-l ovbi:border-zinc-300" aria-hidden="true" />
        {filter(href({ status: '' }), !status, 'усі статуси')}
        {filter(href({ status: 'failed' }), status === 'failed', 'не доставлені')}
      </nav>

      {leads.length === 0 ? (
        <Text tone="muted">Заявок немає.</Text>
      ) : (
        <Table caption="Заявки">
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Дата</TableHead>
              <TableHead>Тип</TableHead>
              <TableHead>Клієнт</TableHead>
              <TableHead>Повідомлення</TableHead>
              <TableHead>Доставка</TableHead>
              <TableHead>Дія</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => {
              const p = lead.payload as LeadPayload
              return (
                <TableRow key={lead.id}>
                  <TableCell>{lead.id}</TableCell>
                  <TableCell className="ovbi:whitespace-nowrap">
                    {formatDate(lead.createdAt)}
                    {lead.env !== 'production' && (
                      <Text as="div">
                        <Badge>{lead.env}</Badge>
                      </Text>
                    )}
                  </TableCell>
                  <TableCell>
                    {TYPE_LABEL[lead.type]}
                    {p.title && (
                      <Text as="div" tone="muted" size="xs">
                        {p.title}
                      </Text>
                    )}
                    {lead.source && (
                      <Text as="div" tone="muted" size="xs">
                        {lead.source}
                      </Text>
                    )}
                  </TableCell>
                  <TableCell>
                    {p.fullName && <Text as="div">{p.fullName}</Text>}
                    {p.phone && (
                      <Text as="div">
                        <TextLink href={`tel:${p.phone}`}>{p.phone}</TextLink>
                      </Text>
                    )}
                    {p.email && (
                      <Text as="div">
                        <TextLink href={`mailto:${p.email}`}>{p.email}</TextLink>
                      </Text>
                    )}
                  </TableCell>
                  <TableCell className="ovbi:max-w-xs ovbi:wrap-break-word ovbi:whitespace-pre-wrap">{p.message}</TableCell>
                  <TableCell>
                    <Badge tone={STATUS_TONE[lead.status]}>{STATUS_LABEL[lead.status]}</Badge>
                    <Text as="div" size="xs" tone="muted">
                      Telegram {lead.telegramDeliveredAt ? '✓' : '✗'} · пошта {lead.emailDeliveredAt ? '✓' : '✗'} ·
                      спроб {lead.attempts}
                    </Text>
                    {lead.lastError && (
                      <Text as="div" size="xs" tone="error">
                        {lead.lastError}
                      </Text>
                    )}
                  </TableCell>
                  <TableCell>{lead.status !== 'delivered' && <RetryButton id={lead.id} />}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </>
  )
}
