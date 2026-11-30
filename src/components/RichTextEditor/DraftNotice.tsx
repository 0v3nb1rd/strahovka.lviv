'use client'

/** Offer to bring back an unsaved copy found in this browser (see useLocalDraft). */
export function DraftNotice({
  savedAt,
  onRestore,
  onDiscard,
}: {
  savedAt: number
  onRestore: () => void
  onDiscard: () => void
}) {
  const when = new Date(savedAt).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm">
      <span>У цьому браузері є незбережена версія від {when}.</span>
      <button type="button" className="btn-primary btn-xs btn" onClick={onRestore}>
        Відновити
      </button>
      <button type="button" className="btn-ghost btn-xs btn" onClick={onDiscard}>
        Відкинути
      </button>
    </div>
  )
}
