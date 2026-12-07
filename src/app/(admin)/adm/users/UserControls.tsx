'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

import type { Role } from '@/db/schema'
import { authClient } from '@/lib/auth-client'

type Target = { id: number; email: string; role: Role; banned: boolean }
type Result = { error: { message?: string; status: number } | null }
type Status = { kind: 'ok' | 'error'; text: string } | null

// Mutations go through the admin plugin; who may change whom is enforced on the server
// (lib/auth/user-admin-rules.ts), the page only hides what the actor cannot do.
// Busy controls get aria-disabled, not `disabled`: a disabled element loses focus, so a keyboard user
// would land on <body> after every change.
function useAction() {
  const router = useRouter()
  const [busy, startTransition] = useTransition()
  const [status, setStatus] = useState<Status>(null)
  // The transition lasts until router.refresh() brings the new row, so `busy` and optimistic values
  // hold until then.
  const run = (action: () => Promise<Result>, okText: string, before?: () => void) => {
    if (busy) return
    setStatus(null)
    startTransition(async () => {
      before?.()
      try {
        const { error } = await action()
        setStatus(
          error ? { kind: 'error', text: error.message || `HTTP ${error.status}` } : { kind: 'ok', text: okText }
        )
        router.refresh()
      } catch {
        setStatus({ kind: 'error', text: 'Мережева помилка' })
      }
    })
  }
  return { busy, status, run }
}

const StatusLine = ({ status }: { status: Status }) => (
  <span
    role="status"
    aria-live="polite"
    className={`block max-w-48 text-xs ${status?.kind === 'error' ? 'text-red-600' : 'text-gray-500'}`}
  >
    {status?.text}
  </span>
)

export function RoleSelect({ user, assignableRoles }: { user: Target; assignableRoles: Role[] }) {
  const { busy, status, run } = useAction()
  // Shows the chosen role while the request runs; falls back to the server value afterwards
  // (the new role on success, the old one on error).
  const [role, setRole] = useOptimistic(user.role)
  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label={`Роль користувача ${user.email}`}
        className="select select-sm w-full"
        value={role}
        aria-disabled={busy}
        onChange={(e) => {
          const next = e.target.value as Role
          run(
            () => authClient.admin.setRole({ userId: String(user.id), role: next }),
            'Роль змінено',
            () => setRole(next)
          )
        }}
      >
        {assignableRoles.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <StatusLine status={status} />
    </div>
  )
}

export function BanButton({ user }: { user: Target }) {
  const { busy, status, run } = useAction()
  const userId = String(user.id)
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-disabled={busy}
        aria-busy={busy}
        className={`btn btn-outline btn-xs ${user.banned ? '' : 'btn-error'}`}
        aria-label={`${user.banned ? 'Розблокувати' : 'Заблокувати'} ${user.email}`}
        onClick={() =>
          user.banned
            ? run(() => authClient.admin.unbanUser({ userId }), 'Розблоковано')
            : run(() => authClient.admin.banUser({ userId }), 'Заблоковано')
        }
      >
        {busy && <span className="loading loading-xs loading-spinner" aria-hidden="true" />}
        {user.banned ? 'Розблокувати' : 'Заблокувати'}
      </button>
      <StatusLine status={status} />
    </div>
  )
}
