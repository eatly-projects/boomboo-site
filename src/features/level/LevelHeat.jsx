import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { Img } from '@/components/brand/Img'
import { Siluet } from '@/components/brand/Siluet'
import { Button, ButtonLink } from '@/components/ui/button'
import { detail, level, productById, seriesLabel } from '@/content/site'
import { waProductLink } from '@/lib/whatsapp'
import { clamp, cn } from '@/lib/utils'
import { useProductDialog } from '@/features/shelf/ProductDialog'

// Posisi ikon di sekitar jar. Aturan brand: maks 2 cabai dan 3 percikan per komposisi.
const ICON_SPOTS = [
  { name: 'cabai', className: 'left-[-6%] top-[14%] w-[13%] -rotate-[18deg]' },
  { name: 'percikan', className: 'right-[-4%] top-[4%] w-[15%]' },
  { name: 'cabai', className: 'right-[-8%] bottom-[18%] w-[12%] rotate-[22deg]' },
  { name: 'percikan', className: 'left-[-2%] bottom-[8%] w-[11%] rotate-12' },
  { name: 'percikan', className: 'left-[42%] top-[-6%] w-[9%] -rotate-12' },
]

/**
 * INTERAKSI 4 · "Berani level berapa?"
 * Pilih seri, lalu geser/ketuk saklar Level 2 ↔ Level 4.
 * Latar memanas (Kertas → Seed Yellow → Boom Red) mengikuti posisi saklar, jar berganti,
 * cabai bertambah, dan teks berubah. Bisa dengan keyboard (panah, Home/End, Spasi).
 */
export function LevelHeat() {
  const reduced = useReducedMotion()
  const { openProduct } = useProductDialog()
  const [seriesId, setSeriesId] = useState(level.series[0])
  const [lvl, setLvl] = useState(2)
  const [hot, setHot] = useState(false)
  const hotRef = useRef(false)

  const trackRef = useRef(null)
  const knobRef = useRef(null)
  const rangeRef = useRef(0)
  const [range, setRange] = useState(0)
  const dragged = useRef(false)
  const knobX = useMotionValue(0)
  const heat = useTransform(knobX, (v) => (rangeRef.current ? clamp(v / rangeRef.current, 0, 1) : 0))
  const yellowO = useTransform(heat, [0, 0.5], [0, 1])
  const redO = useTransform(heat, [0.5, 1], [0, 1])
  const l2O = useTransform(heat, (v) => 1 - v)

  useMotionValueEvent(heat, 'change', (v) => {
    const h = v > 0.55
    if (h !== hotRef.current) {
      hotRef.current = h
      setHot(h)
    }
  })

  // Ukur jarak tempuh tombol saklar
  useEffect(() => {
    const measure = () => {
      const t = trackRef.current
      const k = knobRef.current
      if (!t || !k) return
      const r = Math.max(0, t.clientWidth - k.offsetWidth - 12)
      rangeRef.current = r
      setRange(r)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    return () => ro.disconnect()
  }, [])

  // Saat ukuran berubah, tombol tetap di posisi level aktif
  useEffect(() => {
    knobX.set(lvl === 4 ? range : 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range])

  const setLevel = (n) => {
    setLvl(n)
    animate(knobX, n === 4 ? rangeRef.current : 0, reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 })
  }

  const onKeyDown = (e) => {
    const map = { ArrowRight: 4, ArrowUp: 4, End: 4, ArrowLeft: 2, ArrowDown: 2, Home: 2 }
    if (map[e.key]) {
      e.preventDefault()
      setLevel(map[e.key])
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      setLevel(lvl === 4 ? 2 : 4)
    }
  }

  const p2 = productById[`${seriesId}-2`]
  const p4 = productById[`${seriesId}-4`]
  const current = lvl === 4 ? p4 : p2
  const copy = lvl === 4 ? level.l4 : level.l2
  const iconCount = lvl === 4 ? 5 : 2
  const valueText = current.levelText

  return (
    <section
      id="level"
      aria-labelledby="level-title"
      className={cn(
        'relative isolate overflow-hidden py-20 transition-colors duration-300 sm:py-28',
        hot ? 'focus-light text-kertas' : 'text-cokelat',
      )}
    >
      {/* Tiga lapis latar, hanya opacity yang berubah */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-kertas" />
      <motion.div aria-hidden className="absolute inset-0 -z-10 bg-seed" style={{ opacity: yellowO }} />
      <motion.div aria-hidden className="absolute inset-0 -z-10 bg-boom" style={{ opacity: redO }} />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-7">
          <header className="flex flex-col gap-3">
            <h2 id="level-title" className="font-heading text-[clamp(2.6rem,7.2vw,5.6rem)] leading-[0.9]">
              {level.title}
            </h2>
            <p className="max-w-lg text-lg leading-relaxed opacity-90">{level.intro}</p>
          </header>

          {/* Pilih seri */}
          <LayoutGroup id="level-series">
            <div role="radiogroup" aria-label={level.seriesLabel} className="flex flex-wrap gap-2">
              {level.series.map((id) => {
                const active = id === seriesId
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSeriesId(id)}
                    className={cn(
                      'tap-clean relative min-h-11 rounded-full px-4 font-bold transition-colors active:scale-95',
                      active ? (hot ? 'text-boom' : 'text-kertas') : 'ring-2 ring-current/25',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="level-series-pill"
                        className={cn('absolute inset-0 rounded-full', hot ? 'bg-kertas' : 'bg-cokelat')}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{seriesLabel[id]}</span>
                  </button>
                )
              })}
            </div>
          </LayoutGroup>

          {/* Saklar level */}
          <div className="flex flex-col gap-3">
            <p className="font-sub text-sm font-bold tracking-[0.16em] uppercase opacity-80">{level.switchLabel}</p>
            <div
              ref={trackRef}
              onPointerDown={() => (dragged.current = false)}
              onClick={() => {
                if (dragged.current) return
                setLevel(lvl === 4 ? 2 : 4)
              }}
              className={cn(
                'tap-clean relative flex h-20 w-full max-w-[420px] cursor-pointer items-center justify-between rounded-full px-7 font-heading text-2xl select-none',
                hot ? 'bg-cokelat/30' : 'bg-cokelat/10',
              )}
            >
              {/* Label yang sedang tertutup tombol disembunyikan; angkanya sudah tampil di tombol. */}
              <motion.span aria-hidden style={{ opacity: heat }}>
                Level 2
              </motion.span>
              <motion.span aria-hidden style={{ opacity: l2O }}>
                Level 4
              </motion.span>
              <motion.div
                ref={knobRef}
                role="slider"
                tabIndex={0}
                aria-label={`${level.switchLabel} ${seriesLabel[seriesId]}`}
                aria-valuemin={2}
                aria-valuemax={4}
                aria-valuenow={lvl}
                aria-valuetext={valueText}
                onKeyDown={onKeyDown}
                drag="x"
                dragConstraints={{ left: 0, right: range }}
                dragElastic={0.05}
                dragMomentum={false}
                onDragStart={() => (dragged.current = true)}
                onDragEnd={() => setLevel(heat.get() > 0.5 ? 4 : 2)}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!dragged.current) setLevel(lvl === 4 ? 2 : 4)
                }}
                style={{ x: knobX, touchAction: 'pan-y' }}
                className={cn(
                  'absolute top-1.5 left-1.5 grid size-17 cursor-grab place-items-center rounded-full text-4xl shadow-[0_10px_22px_-10px_rgba(61,31,18,0.7)] active:cursor-grabbing',
                  hot ? 'bg-kertas text-boom' : 'bg-boom text-kertas',
                )}
              >
                <span aria-hidden className="translate-y-[0.04em]">
                  {lvl}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Teks berubah sesuai level */}
          <div aria-live="polite" className="min-h-[9.5rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${seriesId}-${lvl}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <p className="font-heading text-[clamp(2rem,4.4vw,3.2rem)] leading-[0.95]">{copy.title}</p>
                <p className="mt-2 max-w-md text-lg leading-relaxed opacity-90">{copy.text}</p>
                <p className="mt-1 text-sm font-bold opacity-75">
                  {current.name} · {current.levelText}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant={hot ? 'paper' : 'dark'} size="lg" onClick={() => openProduct(current.id)}>
              {level.seeDetail}
            </Button>
            <ButtonLink
              variant={hot ? 'seed' : 'primary'}
              size="lg"
              href={waProductLink(current)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp aria-hidden className="size-5" />
              {detail.cta}
            </ButtonLink>
          </div>
        </div>

        {/* Jar + cabai */}
        <div className="relative mx-auto w-[min(78vw,400px)]">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-boom ring-8 ring-kertas shadow-[0_30px_50px_-30px_rgba(61,31,18,0.8)]">
            <motion.div className="absolute inset-0" style={{ opacity: l2O }}>
              <Img name={p2.image} alt={`${p2.name}, Level 2`} sizes="400px" className="size-full object-cover" />
            </motion.div>
            <motion.div className="absolute inset-0" style={{ opacity: heat }}>
              <Img name={p4.image} alt={`${p4.name}, Level 4`} sizes="400px" className="size-full object-cover" />
            </motion.div>
          </div>
          <div aria-hidden className={cn('pointer-events-none absolute inset-0 transition-colors', hot ? 'text-kertas' : 'text-boom')}>
            <AnimatePresence>
              {ICON_SPOTS.slice(0, iconCount).map((spot, i) => (
                <motion.span
                  key={i}
                  className={cn('absolute', spot.className)}
                  initial={{ opacity: 0, scale: 0.2 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.2 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: i * 0.05 }}
                >
                  <Siluet name={spot.name} className="block w-full" />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
