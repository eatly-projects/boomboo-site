import { Fragment, useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'
import { Asterisk } from '@/components/brand/Asterisk'
import { marquee } from '@/content/site'
import { cn } from '@/lib/utils'

const wrap25 = (v) => ((v % 25) + 25) % 25

/**
 * INTERAKSI 2 · Marquee kecepatan
 * Teks berjalan sendiri, makin cepat saat halaman digulir, dan berbalik arah saat digulir ke atas.
 * Berhenti bekerja saat tidak terlihat. Mati total bila "kurangi gerak" aktif.
 */
export function VelocityMarquee({ words, baseVelocity = -3, className, itemClassName, starClassName }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '120px 0px' })
  const inViewRef = useRef(false)
  inViewRef.current = inView

  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [0, 1000], [0, 5], { clamp: false })
  const x = useTransform(baseX, (v) => `${-25 - wrap25(v)}%`)
  const direction = useRef(1)

  useAnimationFrame((_, delta) => {
    if (reduced || !inViewRef.current) return
    let moveBy = direction.current * baseVelocity * (delta / 1000)
    const f = factor.get()
    if (f < 0) direction.current = -1
    else if (f > 0) direction.current = 1
    moveBy += direction.current * moveBy * f
    baseX.set(baseX.get() + moveBy)
  })

  // 4 salinan: satu salinan = 25% lebar jalur, jadi geseran 25% terlihat mulus tanpa putus.
  const copy = (key) => (
    <span key={key} aria-hidden={key > 0 || undefined} className="flex shrink-0 items-center">
      {[0, 1, 2].map((rep) => (
        <Fragment key={rep}>
          {words.map((w, i) => (
            <Fragment key={`${rep}-${i}`}>
              <span className={cn('px-[0.35em]', itemClassName)}>{w}</span>
              <Asterisk className={cn('mx-[0.25em] size-[0.62em]', starClassName)} />
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  )

  return (
    <div ref={ref} className={cn('overflow-hidden whitespace-nowrap', className)}>
      <motion.div
        className="flex w-max font-heading text-[clamp(2.4rem,7vw,5.8rem)] leading-[1.05]"
        style={reduced ? undefined : { x }}
      >
        {[0, 1, 2, 3].map(copy)}
      </motion.div>
    </div>
  )
}

/** Dua baris marquee berlawanan arah, dipasang setelah hero. */
export function MarqueeBand() {
  return (
    <section aria-label="Gurih, nagih, terbuat dari bahan segar" className="relative overflow-hidden bg-kertas py-6 sm:py-10">
      <VelocityMarquee
        words={marquee.rowOne}
        baseVelocity={-3}
        className="relative z-10 -mx-4 -rotate-[1.5deg] bg-cokelat py-2 text-seed"
        starClassName="text-boom"
      />
      <VelocityMarquee
        words={marquee.rowTwo}
        baseVelocity={2.4}
        className="-mx-4 -mt-1 rotate-[1deg] bg-seed py-2 text-cokelat"
        starClassName="text-boom"
      />
    </section>
  )
}
