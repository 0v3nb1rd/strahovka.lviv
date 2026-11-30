'use client'

import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'

// Unsaved form contents kept in this browser's localStorage: no server requests, no hosting
// dependency. Self-contained (no app imports) so it can move into a package with the editor.

type Stored<T> = { v: 1; savedAt: number; value: T }
export type LocalDraft<T> = { value: T; savedAt: number }

const WRITE_DELAY_MS = 1000
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// Storage can be missing or throw (private mode, quota, blocked site data): then drafts are off.
const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: unknown) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ v: 1, savedAt: Date.now(), value }))
    } catch {}
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key)
    } catch {}
  },
}

// The copy found when a form opens, read once per mount. The form's own writes must not turn
// into an offer, so later renders keep returning this first value until the offer is resolved.
const found = new Map<string, string | null>()
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const snapshot = (key: string) => {
  if (!found.has(key)) {
    const raw = storage.get(key)
    const stored = parse(raw)
    const expired = !stored || Date.now() - stored.savedAt >= MAX_AGE_MS
    if (raw && expired) storage.remove(key) // unreadable or older than 30 days: drop, do not offer
    found.set(key, expired ? null : raw)
  }
  return found.get(key) ?? null
}
const resolve = (key: string) => {
  found.set(key, null)
  listeners.forEach((l) => l())
}

function parse<T>(raw: string | null): Stored<T> | null {
  try {
    const parsed = raw ? (JSON.parse(raw) as Stored<T>) : null
    return parsed?.v === 1 && typeof parsed.savedAt === 'number' ? parsed : null
  } catch {
    return null
  }
}

/**
 * Keeps `current` in localStorage under `key` while it differs from `saved` (written a second after
 * the last change). A copy found on opening that differs from `saved` and is under 30 days old is
 * offered as `draft` until `restore()` or `discard()`; meanwhile nothing is written, so the offer is
 * not overwritten. Call `clear()` after a successful save.
 */
export function useLocalDraft<T>(key: string, current: T, saved: T) {
  // Server render: no storage, no offer (the client then re-renders with what it finds).
  const raw = useSyncExternalStore(
    subscribe,
    () => snapshot(key),
    () => null
  )
  // False while hydrating: the first client render still sees the server snapshot (no copy), and
  // effects of that render must not take it for "nothing stored" and delete the real copy.
  const onClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const stored = useMemo(() => parse<T>(raw), [raw])
  const draft = useMemo<LocalDraft<T> | null>(
    () => (stored && !same(stored.value, saved) ? { value: stored.value, savedAt: stored.savedAt } : null),
    [stored, saved]
  )

  // Forget the first read when the form closes, so the next visit reads storage again.
  useEffect(() => () => void found.delete(key), [key])

  // A copy equal to what is saved (saved elsewhere meanwhile) is dropped instead of offered.
  useEffect(() => {
    if (onClient && stored && !draft) {
      storage.remove(key)
      resolve(key)
    }
  }, [key, stored, draft, onClient])

  useEffect(() => {
    if (!onClient || draft) return
    if (same(current, saved)) {
      storage.remove(key)
      return
    }
    const timer = setTimeout(() => storage.set(key, current), WRITE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [key, current, saved, draft, onClient])

  const restore = useCallback((): T | null => {
    const value = draft?.value ?? null
    resolve(key)
    return value
  }, [key, draft])

  const discard = useCallback(() => {
    storage.remove(key)
    resolve(key)
  }, [key])

  const clear = useCallback(() => {
    storage.remove(key)
    resolve(key)
  }, [key])

  return { draft, restore, discard, clear }
}
