import { useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { LuEraser, LuPointer } from 'react-icons/lu'
import { Img } from '@/components/brand/Img'
import { Button, ButtonLink } from '@/components/ui/button'
import { chiliOil, productById } from '@/content/site'
import { waProductLink } from '@/lib/whatsapp'
import { useParticleCanvas } from '@/features/particles/useParticleCanvas'

// Serpihan cabai (Boom Red & merah tua label) + biji wijen (krem label & kertas)
const PALETTE = [
  { type: 'flake', color: '#E43222' },
  { type: 'flake', color: '#E43222' },
  { type: 'flake', color: '#A42B3E' },
  { type: 'seed', color: '#F9DABF' },
  { type: 'seed', color: '#F8F4EA' },
]

/**
 * INTERAKSI 7 · Sorotan Chili Oil
 * Ketuk/klik di mana saja: serpihan cabai dan wijen bertaburan, jatuh, lalu mengendap di dasar.
 * Maks 120 partikel (yang lama dipakai ulang). Animasi berhenti total saat semua sudah mengendap.
 */
export function ChiliOilSpotlight() {
  const reduced = useReducedMotion()
  const sectionRef = useRef(null)
  const { canvasRef, systemRef } = useParticleCanvas({ max: 120, gravity: 900, avoidLogos: false, enabled: !reduced })
  const [hasFlakes, setHasFlakes] = useState(false)
  const jarX = useMotionValue(0)
  const product = productById['chili-oil']

  const sprinkleAt = (clientX, clientY) => {
    if (reduced || !systemRef.current) return
    const r = sectionRef.current.getBoundingClientRect()
    systemRef.current.sprinkle(clientX - r.left, clientY - r.top, { count: 22, palette: PALETTE })
    setHasFlakes(true)
  }

  const onSectionClick = (e) => {
    if (e.target.closest('a,button')) return
    sprinkleAt(e.clientX, e.clientY)
  }

  // Ketuk jar: jar bergoyang (geser kiri-kanan, tanpa diputar) dan menabur dari mulut jar
  const shakeJar = (e) => {
    if (reduced) return
    animate(jarX, [0, -10, 9, -6, 4, 0], { duration: 0.5 })
    const r = e.currentTarget.getBoundingClientRect()
    sprinkleAt(r.left + r.width / 2, r.top + r.height * 0.12)
  }

  return (
    <section
      id="chili-oil"
      ref={sectionRef}
      aria-labelledby="chili-title"
      className="tap-clean relative isolate overflow-hidden bg-chili text-cokelat"
      onClick={onSectionClick}
      style={{ '--focus': '#3D1F12' }}
    >
      {/* Lampu sorot (statis) */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(52% 46% at 50% 50%, rgba(249,218,191,0.95) 0%, rgba(249,218,191,0.45) 42%, rgba(235,96,163,0) 72%)',
        }}
      />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-20 size-full" />

      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_minmax(320px,440px)_1fr] lg:gap-10">
        <header className="relative z-10 flex flex-col gap-3 text-center lg:text-left">
          <p className="font-sub text-sm font-bold tracking-[0.22em] uppercase">{chiliOil.eyebrow}</p>
          <h2 id="chili-title" className="font-heading text-[clamp(3rem,7.4vw,6rem)] leading-[0.86]">
            {chiliOil.title[0]}
            <br />
            <span className="inline-block rounded-[0.18em] bg-cokelat px-[0.14em] pt-[0.06em] text-chili-krem">{chiliOil.title[1]}</span>
          </h2>
          <p className="font-heading text-2xl">{chiliOil.netto}</p>
        </header>

        <motion.div className="relative z-10 mx-auto w-[min(72vw,420px)]" style={{ x: jarX }}>
          <button type="button" onClick={shakeJar} aria-label="Goyang jar Sesame Garlic Chili Oil dan tabur isinya" className="tap-clean block w-full rounded-[2rem] active:scale-[0.98]">
            <Img name="cutout-chili-oil" alt="" sizes="(min-width: 1024px) 420px, 72vw" className="h-auto w-full" />
          </button>
          <div
            aria-hidden
            className="mx-auto -mt-[6%] h-[8%] w-[80%] rounded-[50%]"
            style={{ background: 'radial-gradient(closest-side, rgba(164,43,62,0.45), rgba(164,43,62,0))' }}
          />
        </motion.div>

        <div className="relative z-10 flex flex-col items-center gap-5 text-center lg:items-start lg:text-left">
          <p className="max-w-sm text-lg leading-relaxed">{chiliOil.text}</p>
          {!reduced && (
            <p className="flex items-center gap-2 rounded-full bg-kertas/90 px-4 py-2 text-sm font-bold">
              <LuPointer aria-hidden className="size-4" />
              {chiliOil.hint}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <ButtonLink href={waProductLink(product)} target="_blank" rel="noopener noreferrer" size="lg" variant="dark">
              <FaWhatsapp aria-hidden className="size-5" />
              {chiliOil.cta}
            </ButtonLink>
            {hasFlakes && (
              <Button
                variant="paper"
                size="lg"
                onClick={() => {
                  systemRef.current?.clear()
                  setHasFlakes(false)
                }}
              >
                <LuEraser aria-hidden className="size-5" />
                {chiliOil.clear}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
