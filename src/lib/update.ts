import { useSyncExternalStore } from 'react'

// The first visit also gets a controller, but then there is no older version to replace.
const hadVersion = !!navigator.serviceWorker?.controller
let updated = false

/** True once a newer version has been downloaded. The page still shows the old one until it is reloaded. */
export const useUpdated = () =>
  useSyncExternalStore(
    subscribe,
    () => updated,
  )

const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
navigator.serviceWorker?.addEventListener('controllerchange', () => {
  updated = hadVersion
  listeners.forEach((listener) => listener())
})
