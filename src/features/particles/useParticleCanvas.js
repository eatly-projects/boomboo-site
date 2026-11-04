import { useEffect, useRef } from 'react'
import { createParticleSystem, logoExclusions } from './engine'

/**
 * Hubungkan mesin partikel ke <canvas ref={canvasRef}>.
 * Canvas ikut ukuran elemennya (ResizeObserver). Sistem dibersihkan saat komponen dilepas.
 * avoidLogos = true: semua [data-logo] di halaman dijauhi partikel.
 */
export function useParticleCanvas({ max = 120, gravity = 1500, avoidLogos = true, enabled = true } = {}) {
  const canvasRef = useRef(null)
  const systemRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !enabled) return
    const system = createParticleSystem(canvas, {
      max,
      gravity,
      getExclusions: avoidLogos ? () => logoExclusions(canvas) : null,
    })
    systemRef.current = system
    const ro = new ResizeObserver(() => system.resize())
    ro.observe(canvas)
    return () => {
      ro.disconnect()
      system.destroy()
      systemRef.current = null
    }
  }, [max, gravity, avoidLogos, enabled])

  return { canvasRef, systemRef }
}
