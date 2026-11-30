import Link from 'next/link'

import { listPostsForAdmin } from '@/lib/_actions/blog'
import { requirePagePermission } from '@/lib/auth/session'
import { POST_CATEGORIES } from '@/lib/validation/post'

export const dynamic = 'force-dynamic'

const formatDate = (d: Date | null) =>
  d ? d.toLocaleDateString('uk-UA', { timeZone: 'Europe/Kyiv', dateStyle: 'short' }) : '—'

export default async function AdminPostsPage() {
  await requirePagePermission({ content: ['edit'] }, '/adm/blog/')
  const posts = await listPostsForAdmin()

  return (
    <section className="p-4">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold">Статті</h1>
          <Link href="/adm/blog/new/" className="btn-primary btn-sm btn">
            Нова стаття
          </Link>
        </div>

        {posts.length === 0 ? (
          <p className="mt-4 text-gray-500">Статей ще немає.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table-compact table w-full">
              <thead>
                <tr>
                  <th scope="col">Дата</th>
                  <th scope="col">Заголовок</th>
                  <th scope="col">Категорія</th>
                  <th scope="col">Статус</th>
                  <th scope="col">Дія</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id} className="align-top">
                    <td className="whitespace-nowrap">{formatDate(p.created_at)}</td>
                    <td className="max-w-md whitespace-normal">{p.title}</td>
                    <td>{POST_CATEGORIES[p.category as keyof typeof POST_CATEGORIES] ?? p.category}</td>
                    <td>
                      {p.status === 'published' ? (
                        <span className="badge-success badge">опубліковано</span>
                      ) : (
                        <span className="badge-ghost badge">чернетка</span>
                      )}
                    </td>
                    <td className="flex flex-wrap gap-2">
                      <Link href={`/adm/blog/${p.id}/`} className="link">
                        Редагувати
                      </Link>
                      {p.status === 'published' && (
                        <a
                          href={`/blog/${p.category}/${p.slug}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link"
                        >
                          На сайті
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
