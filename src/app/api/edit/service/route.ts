import * as yup from 'yup'

import { requirePermission } from '@/lib/auth/session'
import { updService } from '@/lib/_actions/services'

// The editor (`components/Editor/EditTitle`) changes only the service category title.
// `noUnknown` + `stripUnknown` drop every other field so slug, texts etc. cannot be overwritten.
const bodySchema = yup
  .object({
    id: yup.number().integer().positive().required(),
    data: yup
      .object({
        title: yup.string().trim().min(1).max(500).required(),
      })
      .noUnknown()
      .required(),
  })
  .noUnknown()

export async function POST(request: Request) {
  const guard = await requirePermission(request, { content: ['edit'] })
  if ('response' in guard) return guard.response

  let body: yup.InferType<typeof bodySchema>
  try {
    body = await bodySchema.validate(await request.json(), { stripUnknown: true })
  } catch {
    return Response.json({ error: 'Invalid input' }, { status: 400 })
  }

  const { serviceCat, error } = await updService({ id: body.id, data: { title: body.data.title } })
  if (error || !serviceCat) {
    return Response.json({ error: 'Update failed' }, { status: 500 })
  }

  return Response.json({ id: serviceCat.id, title: serviceCat.title })
}
