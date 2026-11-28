import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** false during SSR and hydration, true after the component has mounted in the browser. */
export default function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
