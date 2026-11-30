import { requirePagePermission } from '@/lib/auth/session'
import { PostForm } from '../PostForm'

export const dynamic = 'force-dynamic'

export default async function NewPostPage() {
  await requirePagePermission({ content: ['edit'] }, '/adm/blog/new/')
  return <PostForm />
}
