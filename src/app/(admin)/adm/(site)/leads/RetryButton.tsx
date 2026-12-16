'use client'

import { Button, Text } from '@ovbi/cms/admin/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RetryButton({ id }: { id: number }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const retry = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/leads/retry/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const body = await res.json().catch(() => null)
      if (!res.ok) setError(body?.error ?? `HTTP ${res.status}`)
      else if (body?.status !== 'delivered') setError(body?.lastError ?? 'Не доставлено')
      router.refresh()
    } catch {
      setError('Мережева помилка')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ovbi:flex ovbi:flex-col ovbi:gap-1">
      <Button variant="secondary" size="sm" onClick={retry} loading={busy}>
        Повторити
      </Button>
      <Text as="span" size="xs" tone="error" role="status" aria-live="polite">
        {error}
      </Text>
    </div>
  )
}
