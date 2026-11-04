import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { footer } from '@/content/site'
import { useParticleCanvas } from '@/features/particles/useParticleCanvas'
import { loadSprites } from '@/features/particles/engine'

// Campuran Boom Red + Kertas + Seed supaya terlihat di latar apa pun
const SPRITES = [
  { src: '/brand/cabai-boomred.svg', height: 64 },
  { src: '/brand/cabai-boomred.svg', height: 64, tint: '#F8F4EA' },
  { src: '/brand/percikan-boomred.svg', height: 64 },
  { src: '/brand/percikan-boomred.svg', height: 64, tint: '#F3DB9F' },
]
const SECRET = 'boom'

/**
 * INTERAKSI 12c · Easter egg "BOOM"
 * Mengetik B, O, O, M di keyboard (di luar kolom isian) = ledakan layar penuh + pesan rahasia.
 * Partikel tidak pernah menutupi logo (area [data-logo] di-clip).
 */
export function BoomEasterEgg() {
  const reduced = useReducedMotion()
  const { canvasRef, systemRef } = useParticleCanvas({ max: 120, gravity: 1300, enabled: !reduced })
  const spritesRef = useRef([])
  const buffer = useRef('')
  const [found, setFound] = useState(0)

  useEffect(() => {
    if (reduced) return
    loadSprites(SPRITES).then((s) => (spritesRef.current = s))
  }, [reduced])

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
      const t = e.target
      if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return
      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-SECRET.length)
      if (buffer.current !== SECRET) return
      buffer.current = ''
      setFound((n) => n + 1)
      const sys = systemRef.current
      if (!sys || !spritesRef.current.length) return
      const w = window.innerWidth
      const h = window.innerHeight
      const points = [
        [w * 0.2, h * 0.7],
        [w * 0.8, h * 0.68],
        [w * 0.5, h * 0.55],
        [w * 0.35, h * 0.85],
      ]
      points.forEach(([x, y], i) => {
        setTimeout(() => sys.burst(x, y, { count: 28, power: 1.35, sprites: spritesRef.current, size: [22, 44], life: [1.4, 2.2] }), i * 140)
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [systemRef])

  useEffect(() => {
    if (!found) return
    const t = setTimeout(() => setFound(0), 2800)
    return () => clearTimeout(t)
  }, [found])

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[70] size-full" />
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-[71] flex justify-center px-4">
        <AnimatePresence>
          {found > 0 && (
            <motion.p
              key={found}
              initial={{ opacity: 0, y: 30, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="rounded-full bg-cokelat px-6 py-3 font-heading text-2xl text-seed shadow-xl"
            >
              {footer.eggFound}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
