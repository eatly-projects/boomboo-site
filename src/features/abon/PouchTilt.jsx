import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { Img } from '@/components/brand/Img'
import { clamp, cn } from '@/lib/utils'
import { useFinePointer } from '@/hooks/useMediaQuery'

const MAX_SPIN = 60 // derajat. Dibatasi supaya bagian belakang (cermin) tidak pernah terlihat.

/**
 * INTERAKSI 6b · Pouch miring 3D
 * Mouse: pouch miring ke arah kursor di dalam `regionRef`.
 * Sentuh: geser ke kiri/kanan untuk memutar (maks 60°), lepas = kembali memantul ke depan.
 */
export function PouchTilt({ regionRef, className, sizes = '(min-width: 1024px) 220px, 34vw' }) {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const ref = useRef(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 160, damping: 14 })
  const sry = useSpring(ry, { stiffness: 160, damping: 14 })
  const start = useRef(0)

  useEffect(() => {
    const region = regionRef?.current
    if (!region || !fine || reduced) return
    const move = (e) => {
      if (e.pointerType !== 'mouse' || !ref.current) return
      const r = ref.current.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 1)
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1)
      ry.set(clamp(dx * 34, -26, 26))
      rx.set(clamp(-dy * 26, -18, 18))
    }
    const leave = () => {
      rx.set(0)
      ry.set(0)
    }
    region.addEventListener('pointermove', move)
    region.addEventListener('pointerleave', leave)
    return () => {
      region.removeEventListener('pointermove', move)
      region.removeEventListener('pointerleave', leave)
    }
  }, [regionRef, fine, reduced, rx, ry])

  const touchSpin = !fine && !reduced

  return (
    <div className={cn('[perspective:900px]', className)}>
      <motion.div
        ref={ref}
        style={{ rotateX: srx, rotateY: sry, touchAction: touchSpin ? 'pan-y' : undefined }}
        onPanStart={() => touchSpin && (start.current = ry.get())}
        onPan={(_, info) => touchSpin && ry.set(clamp(start.current + info.offset.x * 0.45, -MAX_SPIN, MAX_SPIN))}
        onPanEnd={() => touchSpin && animate(ry, 0, { type: 'spring', stiffness: 220, damping: 9 })}
        className="relative will-change-transform"
      >
        <Img name="cutout-abon-pouch" alt="Abon Ikan Tuna, Rasa Manis Pedas, pouch 100 g" sizes={sizes} className="h-auto w-full" />
      </motion.div>
      <div
        aria-hidden
        className="mx-auto -mt-[4%] h-[6%] w-[80%] rounded-[50%]"
        style={{ background: 'radial-gradient(closest-side, rgba(136,86,69,0.4), rgba(136,86,69,0))' }}
      />
    </div>
  )
}
