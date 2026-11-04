import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { LuMousePointerClick, LuPointer } from 'react-icons/lu'
import { Logo } from '@/components/brand/Logo'
import { Img } from '@/components/brand/Img'
import { DiamondBorder } from '@/components/brand/DiamondBorder'
import { Button, ButtonLink } from '@/components/ui/button'
import { hero } from '@/content/site'
import { waLink } from '@/lib/whatsapp'
import { clamp, cn } from '@/lib/utils'
import { useFinePointer } from '@/hooks/useMediaQuery'
import { useScrollTo } from '@/hooks/useScrollTo'
import { useParticleCanvas } from '@/features/particles/useParticleCanvas'
import { loadSprites } from '@/features/particles/engine'

const MAX_CHARGE_MS = 1100

// Di atas Boom Red, cabai & percikan memakai warna Kertas / Seed Yellow (aturan brand).
const HERO_SPRITES = [
  { src: '/brand/cabai-boomred.svg', height: 64, tint: '#F8F4EA' },
  { src: '/brand/cabai-boomred.svg', height: 64, tint: '#F8F4EA' },
  { src: '/brand/percikan-boomred.svg', height: 64, tint: '#F8F4EA' },
  { src: '/brand/percikan-boomred.svg', height: 64, tint: '#F3DB9F' },
]

// Produk yang melayang. depth = seberapa jauh ikut kursor (px).
const FLOATERS = [
  { name: 'cutout-abon-pouch', alt: 'Abon Ikan Tuna dalam pouch', className: 'left-[1%] top-[8%] w-[31%]', depth: 22, delay: '0s' },
  { name: 'cutout-chili-oil', alt: 'Sesame Garlic Chili Oil', className: 'right-[0%] top-[2%] w-[37%]', depth: 34, delay: '-1.6s' },
  {
    name: 'cutout-cumi-level-4-terbuka',
    alt: 'Sambal Cumi Daun Jeruk Level 4 dengan tutup terbuka',
    className: 'left-[26%] top-[33%] z-10 w-[47%]',
    depth: 52,
    delay: '-2.8s',
  },
]

/**
 * INTERAKSI 1 · Hero "Tekan untuk BOOM"
 * Klik/ketuk = ledakan cabai & percikan. Tahan = cincin mengisi, ledakan makin besar.
 * Produk melayang ikut kursor (mouse) atau naik-turun pelan (layar sentuh).
 */
export function HeroBoom() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const scrollTo = useScrollTo()
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef)
  const { canvasRef, systemRef } = useParticleCanvas({ max: 120, gravity: 1500, enabled: !reduced })
  const spritesRef = useRef([])
  const chargeRef = useRef(null)
  const chargeAnim = useRef(null)
  const [count, setCount] = useState(0)

  const ringX = useMotionValue(0)
  const ringY = useMotionValue(0)
  const ringP = useMotionValue(0)
  const ringO = useMotionValue(0)
  const ringScale = useTransform(ringP, [0, 1], [0.55, 1.4])

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 55, damping: 16 })
  const smy = useSpring(my, { stiffness: 55, damping: 16 })

  useEffect(() => {
    if (reduced) return
    let alive = true
    loadSprites(HERO_SPRITES).then((s) => {
      if (alive) spritesRef.current = s
    })
    return () => {
      alive = false
    }
  }, [reduced])

  const fire = (x, y, charge) => {
    const sys = systemRef.current
    if (sys && spritesRef.current.length) {
      sys.burst(x, y, {
        count: Math.round(14 + charge * 52),
        power: 0.85 + charge * 0.95,
        sprites: spritesRef.current,
        size: [16 + charge * 6, 30 + charge * 16],
      })
    }
    setCount((c) => c + 1)
  }

  const local = (e) => {
    const r = sectionRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('a,button')) return
    const { x, y } = local(e)
    chargeRef.current = { id: e.pointerId, x, y, start: performance.now() }
    if (reduced) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    ringX.set(x)
    ringY.set(y)
    ringP.set(0)
    ringO.set(1)
    chargeAnim.current?.stop()
    chargeAnim.current = animate(ringP, 1, { duration: MAX_CHARGE_MS / 1000, ease: 'linear' })
  }

  const release = (e, cancelled = false) => {
    const c = chargeRef.current
    if (!c || (e && e.pointerId !== c.id)) return
    chargeRef.current = null
    chargeAnim.current?.stop()
    animate(ringO, 0, { duration: 0.2 })
    if (cancelled) return
    fire(c.x, c.y, clamp((performance.now() - c.start) / MAX_CHARGE_MS, 0, 1))
  }

  const onPointerMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const r = sectionRef.current.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
    my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }

  // Tombol untuk keyboard / pembaca layar: ledakan sedang dari tombolnya
  const onBoomButton = (e) => {
    const s = sectionRef.current.getBoundingClientRect()
    const b = e.currentTarget.getBoundingClientRect()
    fire(b.left - s.left + b.width / 2, b.top - s.top, 0.55)
  }

  const floatMode = reduced ? 'static' : fine ? 'mouse' : 'bob'

  return (
    <section
      id="beranda"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="focus-light tap-clean relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-boom text-kertas select-none"
      onPointerDown={onPointerDown}
      onPointerUp={(e) => release(e)}
      onPointerCancel={(e) => release(e, true)}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      onContextMenu={(e) => {
        if (chargeRef.current) e.preventDefault()
      }}
    >
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full" />

      {/* Cincin pengisian saat ditahan */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-30 -mt-14 -ml-14 size-28"
        style={{ x: ringX, y: ringY, opacity: ringO, scale: ringScale }}
      >
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#F8F4EA" strokeOpacity="0.3" strokeWidth="7" />
          <motion.circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#F3DB9F"
            strokeWidth="9"
            strokeLinecap="round"
            style={{ pathLength: ringP }}
          />
        </svg>
      </motion.div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-6 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-[1.08fr_1fr] lg:gap-4 lg:pt-32 lg:pb-20">
        <div className="flex flex-col items-start gap-5">
          <Logo color="putih" eager className="mb-3 w-[clamp(210px,30vw,400px)]" />
          <p className="font-sub text-sm font-bold tracking-[0.22em] text-kertas uppercase">{hero.eyebrow}</p>
          <h1 id="hero-title" className="font-heading text-[clamp(3rem,8.2vw,7rem)] leading-[0.86]">
            {hero.title[0]}
            <br />
            <span className="text-seed">{hero.title[1]}</span>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-kertas">{hero.text}</p>
          {!reduced && (
            <p className="flex max-w-md items-start gap-2 text-[0.98rem] leading-snug font-bold text-kertas">
              {fine ? (
                <LuMousePointerClick aria-hidden className="mt-0.5 size-5 shrink-0" />
              ) : (
                <LuPointer aria-hidden className="mt-0.5 size-5 shrink-0" />
              )}
              {fine ? hero.hintMouse : hero.hintTouch}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="paper" size="lg" onClick={onBoomButton}>
              {hero.button}
            </Button>
            <ButtonLink
              variant="outline"
              size="lg"
              href="#rak"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('rak')
              }}
            >
              {hero.ctaPrimary}
            </ButtonLink>
            <ButtonLink variant="seed" size="lg" href={waLink()} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp aria-hidden className="size-5" />
              {hero.ctaSecondary}
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto aspect-[1/0.95] w-full max-w-[400px] sm:max-w-[520px] lg:max-w-[580px]">
          {FLOATERS.map((item) => (
            <Floater key={item.name} item={item} smx={smx} smy={smy} mode={floatMode} playing={inView} />
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-5 pb-4 sm:px-8">
        <p aria-live="polite" className="min-h-11 font-heading text-2xl leading-none text-seed">
          <AnimatePresence mode="popLayout">
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ opacity: 0, y: 12, scale: 1.4 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="inline-block rounded-full bg-cokelat/25 px-4 py-2.5"
              >
                {hero.counter}
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </p>
      </div>
      <DiamondBorder color="#F8F4EA" className="relative z-10 mb-4" />
    </section>
  )
}

function Floater({ item, smx, smy, mode, playing }) {
  const x = useTransform(smx, (v) => v * item.depth)
  const y = useTransform(smy, (v) => v * item.depth * 0.6)
  return (
    <motion.div className={cn('absolute', item.className)} style={mode === 'mouse' ? { x, y } : undefined}>
      <div
        className={cn(mode === 'bob' && 'animate-bob')}
        style={mode === 'bob' ? { animationDelay: item.delay, animationPlayState: playing ? 'running' : 'paused' } : undefined}
      >
        <Img name={item.name} alt={item.alt} eager sizes="(min-width: 1024px) 22vw, 44vw" className="h-auto w-full" />
      </div>
      <div
        aria-hidden
        className="mx-auto -mt-[5%] h-[9%] w-[78%] rounded-[50%]"
        style={{ background: 'radial-gradient(closest-side, rgba(61,31,18,0.38), rgba(61,31,18,0))' }}
      />
    </motion.div>
  )
}
