import * as yup from 'yup'

import { requirePermission } from '@/lib/auth/session'
import { getLead } from '@/lib/leads'
import { deliverLead } from '@/lib/leads/deliver'

// "Retry delivery" button in /adm/leads. Not limited by the automatic attempt count:
// the admin decides. Only channels that have not received the lead are retried.
export const maxDuration = 30

const bodySchema = yup.object({ id: yup.number().strict().integer().positive().required() })

export async function POST(request: Request) {
  const guard = await requirePermission(request, { lead: ['retry'] })
  if ('response' in guard) return guard.response

  let id: number
  try {
    ;({ id } = await bodySchema.validate(await request.json(), { stripUnknown: true }))
  } catch {
    return Response.json({ error: 'Invalid input' }, { status: 400 })
  }

  const lead = await getLead(id)
  if (!lead) return Response.json({ error: 'Not found' }, { status: 404 })
  if (lead.status === 'delivered') return Response.json({ status: lead.status })

  try {
    const updated = await deliverLead(lead)
    return Response.json({ status: updated.status, lastError: updated.lastError })
  } catch (err) {
    console.error(`[leads] manual retry of #${id} failed:`, err instanceof Error ? err.message : err)
    return Response.json({ error: 'Retry failed' }, { status: 500 })
  }
}
