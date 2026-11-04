import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { LuChevronsLeftRight } from 'react-icons/lu'
import { Img } from '@/components/brand/Img'
import { detail } from '@/content/site'
import { clamp, cn } from '@/lib/utils'

/**
 * INTERAKSI 3b · "Buka tutupnya" (slider sebelum/sesudah)
 * Kiri garis = jar tertutup, kanan garis = jar terbuka.
 * Seret di mana saja di gambar (mouse/jari), atau fokus ke pegangan lalu pakai panah kiri/kanan, Home, End.
 * Hanya transform yang dianimasikan (tanpa clip-path), jadi ringan.
 */
export function RevealSlider({ closed, open, altClosed, altOpen, className, initial = 55 }) {
  const reduced = useReducedMotion()
  const rootRef = useRef(null)
  const handleRef = useRef(null)
  const dragging = useRef(false)
  const pos = useMotionValue(initial) // posisi garis dari kiri, 0-100
  const outerX = useTransform(pos, (v) => `${v - 100}%`)
  const innerX = useTransform(pos, (v) => `${100 - v}%`)
  const inView = useInView(rootRef, { once: true, amount: 0.6 })

  useMotionValueEvent(pos, 'change', (v) => {
    const el = handleRef.current
    if (!el) return
    el.setAttribute('aria-valuenow', String(Math.round(v)))
    el.setAttribute('aria-valuetext', `${Math.round(100 - v)} persen terbuka`)
  })

  // Sekali saat terlihat: garis bergeser sedikit sebagai petunjuk
  useEffect(() => {
    if (!inView || reduced) return
    const a = animate(pos, [initial, initial - 18, initial], { duration: 1.4, ease: 'easeInOut', delay: 0.3 })
    return () => a.stop()
  }, [inView, reduced, initial, pos])

  const setFromClient = (clientX) => {
    const r = rootRef.current.getBoundingClientRect()
    pos.set(clamp(((clientX - r.left) / r.width) * 100, 0, 100))
  }

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 20 : 5
    let next = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = pos.get() - step
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = pos.get() + step
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = 100
    if (next === null) return
    e.preventDefault()
    animate(pos, clamp(next, 0, 100), { type: 'spring', stiffness: 400, damping: 40 })
  }

  return (
    <div
      ref={rootRef}
      className={cn('tap-clean relative aspect-square w-full cursor-ew-resize overflow-hidden select-none', className)}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
        setFromClient(e.clientX)
      }}
      onPointerMove={(e) => dragging.current && setFromClient(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      {/* Bawah: jar terbuka */}
      <Img name={open} alt={altOpen} sizes="(min-width: 768px) 460px, 100vw" className="absolute inset-0 size-full object-cover" />
      {/* Atas: jar tertutup, dipotong dengan dua geseran transform */}
      <motion.div aria-hidden className="absolute inset-0 overflow-hidden" style={{ x: outerX }}>
        <motion.div className="absolute inset-0" style={{ x: innerX }}>
          <Img name={closed} alt={altClosed} sizes="(min-width: 768px) 460px, 100vw" className="size-full object-cover" />
        </motion.div>
      </motion.div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-cokelat/80 px-3 py-1 text-xs font-bold text-kertas">
        {detail.revealClosed}
      </span>
      <span className="pointer-events-none absolute top-3 right-14 rounded-full bg-kertas/90 px-3 py-1 text-xs font-bold text-cokelat">
        {detail.revealOpen}
      </span>

      {/* Garis + pegangan, ikut geseran yang sama */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ x: outerX }}>
        <div className="absolute inset-y-0 right-0 w-1 translate-x-1/2 bg-kertas shadow-[0_0_0_1px_rgba(61,31,18,0.25)]" />
        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          aria-label={`${detail.reveal}. ${detail.revealHint}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={initial}
          aria-valuetext={`${100 - initial} persen terbuka`}
          onKeyDown={onKeyDown}
          className="pointer-events-auto absolute top-1/2 right-0 grid size-14 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-kertas text-cokelat shadow-[0_8px_20px_-6px_rgba(61,31,18,0.55)] ring-4 ring-boom"
        >
          <LuChevronsLeftRight aria-hidden className="size-6" />
        </div>
      </motion.div>
    </div>
  )
}
