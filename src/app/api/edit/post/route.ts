import { revalidatePath } from 'next/cache'

import type { Post } from '@/db/schema'
import { requirePermission } from '@/lib/auth/session'
import { createPost, deletePost, getPostById, updatePost } from '@/lib/_actions/blog'
import { validatePostInput } from '@/lib/validation/post'

// Article editor (`/adm/blog/`): POST creates, PUT `{ id, …fields }` updates, DELETE `?id=` removes.
// Only the editor's fields are written (validatePostInput); author is the signed-in user on create.

type Where = Pick<Post, 'slug' | 'category'>

// Home, blog and category pages are static: refresh every page that shows or showed the post
// (sitemap.xml is rendered on request).
function refresh(...posts: Where[]) {
  for (const path of ['/', '/blog/']) revalidatePath(path)
  for (const p of posts) {
    revalidatePath(`/blog/${p.category}/`)
    revalidatePath(`/blog/${p.category}/${p.slug}/`)
  }
}

const parseId = (raw: unknown): number | null => {
  const id = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,9}$/.test(raw) ? Number(raw) : NaN
  return Number.isInteger(id) && id > 0 ? id : null
}

const CONFLICT = { error: 'Така адреса вже є: змініть поле «Адреса»' }
const NOT_FOUND = { error: 'Статтю не знайдено (можливо, її видалили)' }
const FAILED = { error: 'Не вдалося зберегти' }

export async function POST(request: Request) {
  const guard = await requirePermission(request, { content: ['edit'] })
  if ('response' in guard) return guard.response
  const parsed = validatePostInput(await request.json().catch(() => null))
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const result = await createPost(parsed.value, Number(guard.user.id))
  if ('conflict' in result) return Response.json(CONFLICT, { status: 409 })
  if (!('post' in result)) return Response.json(FAILED, { status: 500 })
  refresh(result.post)
  const { id, slug, category } = result.post
  return Response.json({ id, slug, category }, { status: 201 })
}

export async function PUT(request: Request) {
  const guard = await requirePermission(request, { content: ['edit'] })
  if ('response' in guard) return guard.response
  const body = await request.json().catch(() => null)
  const id = parseId((body as { id?: unknown } | null)?.id)
  if (!id) return Response.json({ error: 'Невірний id' }, { status: 400 })
  const parsed = validatePostInput(body)
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const before = await getPostById(id)
  if (!before) return Response.json(NOT_FOUND, { status: 404 })
  const result = await updatePost(id, parsed.value)
  if ('notFound' in result) return Response.json(NOT_FOUND, { status: 404 })
  if ('conflict' in result) return Response.json(CONFLICT, { status: 409 })
  if (!('post' in result)) return Response.json(FAILED, { status: 500 })
  refresh(before, result.post)
  const { title, category, slug, short_text, image_url, full_text, status } = result.post
  return Response.json({ id, title, category, slug, short_text, image_url: image_url ?? '', full_text, status })
}

export async function DELETE(request: Request) {
  const guard = await requirePermission(request, { content: ['edit'] })
  if ('response' in guard) return guard.response
  const id = parseId(new URL(request.url).searchParams.get('id'))
  if (!id) return Response.json({ error: 'Невірний id' }, { status: 400 })

  const result = await deletePost(id)
  if ('notFound' in result) return Response.json(NOT_FOUND, { status: 404 })
  if (!('post' in result)) return Response.json({ error: 'Не вдалося видалити' }, { status: 500 })
  refresh(result.post)
  return Response.json({ id })
}
