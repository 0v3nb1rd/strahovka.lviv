import { ROLES } from '@/db/schema'
import { requirePagePermission } from '@/lib/auth/session'
import { listUsers } from '@/lib/users'
import { BanButton, RoleSelect } from './UserControls'

export const dynamic = 'force-dynamic'

const PROVIDER_LABEL: Record<string, string> = { google: 'Google', credential: 'пароль' }
const LAST_METHOD_LABEL: Record<string, string> = { google: 'Google', email: 'пароль' }

const formatDate = (d: Date) => d.toLocaleDateString('uk-UA', { timeZone: 'Europe/Kyiv', dateStyle: 'short' })

export default async function UsersPage() {
  const session = await requirePagePermission({ user: ['list'] }, '/adm/users/')
  const actor = { id: Number(session.user.id), role: session.user.role }
  const users = await listUsers()
  // The same limits as lib/auth/user-admin-rules.ts (which enforces them): no root for non-roots,
  // nothing on one's own row.
  const assignableRoles = actor.role === 'root' ? [...ROLES] : ROLES.filter((r) => r !== 'root')

  return (
    <section className="p-4">
      <div className="container">
        <h1 className="text-lg font-bold">Користувачі</h1>

        <div className="mt-4 overflow-x-auto">
          <table className="table-compact table w-full">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Користувач</th>
                <th scope="col">Роль</th>
                <th scope="col">Способи входу</th>
                <th scope="col">Останній вхід</th>
                <th scope="col">Створено</th>
                <th scope="col">Дія</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const editable = u.id !== actor.id && (actor.role === 'root' || u.role !== 'root')
                return (
                  <tr key={u.id} className="align-top">
                    <td>{u.id}</td>
                    <td className="whitespace-normal">
                      <div>{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                      {u.banned && <span className="badge-error badge badge-sm">заблоковано</span>}
                    </td>
                    <td>
                      {editable ? (
                        <RoleSelect user={u} assignableRoles={assignableRoles} />
                      ) : (
                        <span>
                          {u.role}
                          {u.id === actor.id && <span className="text-xs text-gray-500"> (ви)</span>}
                        </span>
                      )}
                    </td>
                    <td>{u.providers.map((p) => PROVIDER_LABEL[p] ?? p).join(', ') || '—'}</td>
                    <td>{u.lastLoginMethod ? LAST_METHOD_LABEL[u.lastLoginMethod] ?? u.lastLoginMethod : '—'}</td>
                    <td className="whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td>{editable && <BanButton user={u} />}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
