import { redirect } from 'next/navigation'

// Old duplicate of the article list.
export default function OldNewsPage() {
  redirect('/adm/blog/')
}
