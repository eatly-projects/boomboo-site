import { useEffect } from 'react'
import { useLenis } from 'lenis/react'

/** Hentikan smooth scroll Lenis selama `active` (mis. dialog terbuka). */
export function useLenisPause(active) {
  const lenis = useLenis()
  useEffect(() => {
    if (!lenis || !active) return
    lenis.stop()
    return () => lenis.start()
  }, [lenis, active])
}
