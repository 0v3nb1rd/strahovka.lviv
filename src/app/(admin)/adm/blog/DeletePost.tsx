'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

/** «Видалити» with a confirmation dialog; on success goes back to the article list. */
export function DeletePost({ id, title }: { id: number; title: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)

  return (
    <div className="flex flex-col gap-2 border-t border-black/10 pt-6">
      <button
        ref={opener}
        type="button"
        className="btn-outline btn-error btn-sm btn self-start"
        onClick={() => setOpen(true)}
      >
        Видалити статтю
      </button>
      <p className="text-xs text-gray-500">Щоб лише прибрати статтю з сайту, зробіть її чернеткою.</p>
      {open && (
        <ConfirmDialog
          id={id}
          title={title}
          onCancel={() => {
            setOpen(false)
            opener.current?.focus()
          }}
          onDeleted={() => {
            router.replace('/adm/blog/')
            router.refresh()
          }}
        />
      )}
    </div>
  )
}

function ConfirmDialog(props: { id: number; title: string; onCancel: () => void; onDeleted: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const remove = async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/edit/post/?id=${props.id}`, { method: 'DELETE' })
      const json = await res.json().catch(() => null)
      if (res.ok || res.status === 404) return props.onDeleted() // 404: already gone
      setError(json?.error ?? `Помилка ${res.status}`)
    } catch {
      setError('Мережева помилка — статтю не видалено')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-post-title"
      aria-describedby="delete-post-text"
      onClose={props.onCancel}
      className="w-full max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-black/40"
    >
      <h2 id="delete-post-title" className="text-lg font-bold">
        Видалити статтю назавжди?
      </h2>
      <p id="delete-post-text" className="mt-2 text-sm">
        «{props.title}» зникне з сайту разом з лайками й переглядами. Повернути її не вийде.
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        {/* Focus starts on the safe choice. */}
        <button type="button" autoFocus className="btn-ghost btn-sm btn" onClick={() => ref.current?.close()}>
          Скасувати
        </button>
        <button type="button" aria-disabled={busy} aria-busy={busy} className="btn btn-sm btn-error" onClick={remove}>
          {busy && <span className="loading loading-xs loading-spinner" aria-hidden="true" />}
          Видалити
        </button>
      </div>
    </dialog>
  )
}
