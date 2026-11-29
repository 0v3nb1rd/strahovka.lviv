'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

export default function SignButton({ name }: { name: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    await authClient.signOut()
    router.replace('/login/')
    router.refresh()
  }

  return (
    <div className="mx-auto flex items-center gap-4">
      <p className="text-sky-600">{name}</p>
      <button type="button" onClick={signOut} disabled={pending} className="btn-secondary btn">
        Вийти
      </button>
    </div>
  )
}
