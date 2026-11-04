import { useRef } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'motion/react'
import { LuMousePointer2, LuPointer } from 'react-icons/lu'
import { Logo } from '@/components/brand/Logo'
import { Siluet } from '@/components/brand/Siluet'
import { DiamondBorder } from '@/components/brand/DiamondBorder'
import { Button } from '@/components/ui/button'
import { cumi } from '@/content/site'
import { clamp } from '@/lib/utils'
import { useFinePointer } from '@/hooks/useMediaQuery'
import { useProductDialog } from '@/features/shelf/ProductDialog'
import { RetroWaves } from './RetroWaves'

/**
 * INTERAKSI 5 · Dunia Seri Cumi
 * Mouse: Si Cumi mengikuti kursor dengan pegas (lambat, seperti berenang) dan miring sesuai arah.
 * Sentuh: ketuk laut, Si Cumi berenang ke titik itu.
 * Maskot dipakai utuh: hanya geser, putar, dan naik-turun. Tidak pernah dicerminkan.
 */
export function DuniaCumi() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const { openProduct } = useProductDialog()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const lastPointer = useRef('mouse')
  const inView = useInView(sectionRef, { margin: '80px 0px' })

  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const sx = useSpring(tx, { stiffness: 40, damping: 11, mass: 1.2 })
  const sy = useSpring(ty, { stiffness: 40, damping: 11, mass: 1.2 })
  const vx = useVelocity(sx)
  const rotate = useTransform(vx, [-900, 0, 900], [-14, 0, 14], { clamp: true })

  const swimTo = (clientX, clientY) => {
    const r = stageRef.current.getBoundingClientRect()
    const maxX = Math.max(0, r.width / 2 - r.width * 0.18)
    const maxY = Math.max(0, r.height / 2 - r.height * 0.2)
    tx.set(clamp(clientX - (r.left + r.width / 2), -maxX, maxX))
    ty.set(clamp(clientY - (r.top + r.height / 2), -maxY, maxY))
  }

  return (
    <section
      id="cumi"
      ref={sectionRef}
      aria-labelledby="cumi-title"
      className="focus-light relative isolate overflow-hidden bg-cumi text-cumi-krem"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        swimTo(e.clientX, e.clientY)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        tx.set(0)
        ty.set(0)
      }}
    >
      <DiamondBorder color="#E43222" size={12} className="pt-6" />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-14 pb-6 sm:px-8 sm:pt-20 lg:grid-cols-[1fr_1fr] lg:gap-6">
        <div className="relative z-10 flex flex-col items-start gap-5">
          <p className="font-sub text-sm font-bold tracking-[0.2em] text-kerupuk uppercase">{cumi.eyebrow}</p>
          <Logo color="krem" className="my-2 w-[clamp(150px,18vw,220px)]" />
          <h2 id="cumi-title" className="font-heading text-[clamp(3rem,8vw,6.4rem)] leading-[0.86]">
            <span className="text-boom">{cumi.titleTop}</span>
            <br />
            {cumi.titleBottom}
          </h2>
          <p className="font-heading text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[0.95] text-kerupuk">{cumi.tagline}</p>
          <p className="max-w-md text-lg leading-relaxed">{cumi.text}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {cumi.buttons.map((b, i) => (
              <Button key={b.product} variant={i === 0 ? 'paper' : 'primary'} size="lg" onClick={() => openProduct(b.product)}>
                {b.label}
              </Button>
            ))}
          </div>
          {!reduced && (
            <p className="flex items-center gap-2 text-sm font-bold text-cumi-krem/85">
              {fine ? <LuMousePointer2 aria-hidden className="size-4" /> : <LuPointer aria-hidden className="size-4" />}
              {fine ? cumi.hintMouse : cumi.hintTouch}
            </p>
          )}
        </div>

        {/* Panggung laut */}
        <div
          ref={stageRef}
          className="tap-clean relative mx-auto aspect-[1/1.05] w-full max-w-[520px]"
          onPointerDown={(e) => (lastPointer.current = e.pointerType)}
          onClick={(e) => {
            // klik (bukan geser/scroll) di layar sentuh: berenang ke titik ketukan
            if (reduced || lastPointer.current === 'mouse') return
            swimTo(e.clientX, e.clientY)
          }}
        >
          {/* gelembung & aksen kecil (statis). Cabai maks 2, percikan maks 3, semua ≤25% tinggi cumi */}
          <div aria-hidden className="absolute inset-0">
            <span className="absolute top-[12%] left-[10%] size-5 rounded-full ring-2 ring-cumi-krem/40" />
            <span className="absolute top-[30%] right-[8%] size-3 rounded-full ring-2 ring-cumi-krem/40" />
            <span className="absolute bottom-[22%] left-[16%] size-4 rounded-full ring-2 ring-cumi-krem/30" />
            <Siluet name="percikan" className="absolute top-[6%] right-[22%] w-[8%] text-cumi-krem" />
            <Siluet name="percikan" className="absolute bottom-[30%] right-[4%] w-[6%] text-kerupuk" />
            <Siluet name="cabai" className="absolute bottom-[8%] left-[6%] w-[9%] -rotate-[24deg] text-boom" />
          </div>

          <motion.div className="absolute inset-0 flex items-center justify-center" style={{ x: sx, y: sy, rotate: reduced ? 0 : rotate }}>
            <motion.img
              src="/brand/maskot-cumi-merah.svg"
              width={188}
              height={276}
              alt="Si Cumi, maskot Sambal Cumi Daun Jeruk"
              draggable={false}
              className="h-[72%] w-auto select-none"
              animate={inView && !reduced ? { y: [0, -14, 0] } : { y: 0 }}
              transition={inView && !reduced ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
            />
          </motion.div>
        </div>
      </div>

      <RetroWaves targetRef={sectionRef} className="relative -mt-4" />
    </section>
  )
}
