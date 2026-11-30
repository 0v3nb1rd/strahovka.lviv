import { notFound } from 'next/navigation'

import { getPostById } from '@/lib/_actions/blog'
import { requirePagePermission } from '@/lib/auth/session'
import type { PostCategory } from '@/lib/validation/post'
import { PostForm } from '../PostForm'

export const dynamic = 'force-dynamic'

export default async function EditPostPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  await requirePagePermission({ content: ['edit'] }, `/adm/blog/${encodeURIComponent(id)}/`)
  const post = /^\d{1,9}$/.test(id) ? await getPostById(Number(id)) : null
  if (!post) notFound()

  return (
    <PostForm
      id={post.id}
      initial={{
        title: post.title,
        category: (post.category === 'tips' ? 'tips' : 'news') as PostCategory,
        slug: post.slug,
        short_text: post.short_text ?? '',
        image_url: post.image_url ?? '',
        full_text: post.full_text ?? '',
        status: post.status,
      }}
    />
  )
}
