import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

/**
 * INTERAKSI 12b · Tombol magnetis
 * Dengan mouse, tombol "tertarik" ke arah kursor saat kursor mendekat. Di layar sentuh tidak aktif
 * (tombol tetap punya umpan balik tekan dari kelas active:scale).
 */
export function Magnetic({ children, strength = 0.35, className }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 14, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 14, mass: 0.4 })

  const onMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    // Area tangkap sedikit lebih lebar dari tombolnya (p-4 -m-4)
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`-m-4 inline-block p-4 ${className ?? ''}`}>
      <motion.div style={{ x: sx, y: sy }}>{children}</motion.div>
    </div>
  )
}
