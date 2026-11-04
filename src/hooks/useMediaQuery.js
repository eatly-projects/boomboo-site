import { useSyncExternalStore } from 'react'

/** true/false sesuai media query, ikut berubah saat layar berubah. */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Mouse/trackpad (bisa hover, pointer presisi). false untuk layar sentuh. */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)')
