import { motion, useScroll, useSpring } from 'motion/react'

/** Garis progres baca di paling atas layar (hanya transform scaleX). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-50 h-1.5 origin-left bg-seed shadow-[0_1px_0_rgba(61,31,18,0.25)]"
      style={{ scaleX }}
    />
  )
}
