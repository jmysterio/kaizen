import { useSyncExternalStore } from 'react'

// Hash routing: works on GitHub Pages and offline with no server rewrites.
const subscribe = (cb: () => void) => {
  addEventListener('hashchange', cb)
  return () => removeEventListener('hashchange', cb)
}
export const currentRoute = () => location.hash.replace(/^#\/?/, '') || 'today'

export const useRoute = () => useSyncExternalStore(subscribe, currentRoute)
export const href = (route: string) => `#/${route}`
