import { useCallback } from 'react'
import { useLenis } from 'lenis/react'

/** Gulir ke section (#id). Pakai Lenis bila aktif, kalau tidak pakai scroll bawaan. */
export function useScrollTo() {
  const lenis = useLenis()
  return useCallback(
    (id) => {
      const el = document.getElementById(id)
      if (!el) return
      if (lenis) {
        lenis.scrollTo(el, { offset: -64, duration: 1.2 })
      } else {
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
      }
    },
    [lenis],
  )
}
