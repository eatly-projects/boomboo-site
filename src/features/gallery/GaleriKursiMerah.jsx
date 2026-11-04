import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useLenis } from 'lenis/react'
import { LuExpand } from 'react-icons/lu'
import { Img, imageRatio } from '@/components/brand/Img'
import { SectionHeading } from '@/components/brand/SectionHeading'
import { galeri } from '@/content/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Lightbox } from './Lightbox'

/**
 * INTERAKSI 10 · Galeri Kursi Merah
 * Desktop (≥1024 px): section "ditahan" (pinned) dan foto berjalan horizontal mengikuti scroll.
 * HP/tablet atau "kurangi gerak": baris foto geser biasa dengan snap.
 * Ketuk foto = lightbox.
 */
export function GaleriKursiMerah() {
  const reduced = useReducedMotion()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const [index, setIndex] = useState(null)
  const pinned = desktop && !reduced

  return (
    <section id="galeri" aria-labelledby="galeri-title" className="focus-light relative bg-cokelat text-kertas">
      {pinned ? <PinnedTrack onOpen={setIndex} /> : <SwipeTrack onOpen={setIndex} />}
      <Lightbox items={galeri.items} index={index} onIndexChange={setIndex} />
    </section>
  )
}

function Heading() {
  return <SectionHeading id="galeri-title" title={galeri.title} intro={galeri.intro} titleClassName="text-seed" />
}

function PhotoButton({ item, i, onOpen, className, imgClassName, sizes }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(i)}
      aria-label={galeri.open(item.caption)}
      className={`group tap-clean relative block shrink-0 overflow-hidden rounded-[1.6rem] bg-boom active:scale-[0.98] ${className}`}
    >
      <Img name={item.image} alt="" sizes={sizes} className={imgClassName} />
      <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-kertas text-cokelat opacity-90 transition-transform group-hover:scale-110">
        <LuExpand aria-hidden className="size-5" />
      </span>
    </button>
  )
}

function PinnedTrack({ onOpen }) {
  const outerRef = useRef(null)
  const trackRef = useRef(null)
  const distRef = useRef(0)
  const [dims, setDims] = useState(() => ({ distance: 0, vh: typeof window === 'undefined' ? 800 : window.innerHeight }))

  useEffect(() => {
    const measure = () => {
      const t = trackRef.current
      if (!t) return
      const distance = Math.max(0, t.scrollWidth - window.innerWidth)
      distRef.current = distance
      setDims({ distance, vh: window.innerHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const lenis = useLenis()
  // Tab ke foto yang belum terlihat: gulir halaman sampai foto itu ada di tengah layar
  const onFocusItem = (e) => {
    const li = e.currentTarget
    const sticky = li.closest('[data-sticky]')
    if (sticky) sticky.scrollLeft = 0
    const dist = distRef.current
    if (!dist || !outerRef.current) return
    const want = Math.min(dist, Math.max(0, li.offsetLeft - window.innerWidth / 2 + li.offsetWidth / 2))
    const top = outerRef.current.getBoundingClientRect().top + window.scrollY + want
    if (lenis) lenis.scrollTo(top, { immediate: true })
    else window.scrollTo({ top })
  }

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, (v) => -v * distRef.current)
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div ref={outerRef} className="relative" style={{ height: dims.distance + dims.vh }}>
      <div data-sticky className="sticky top-0 flex h-[100svh] flex-col justify-center gap-8 overflow-hidden pt-16">
        <div className="mx-auto w-full max-w-7xl px-8">
          <Heading />
        </div>
        <motion.ul ref={trackRef} style={{ x }} className="flex w-max items-center gap-6 px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {galeri.items.map((item, i) => (
            <li key={item.image} onFocus={onFocusItem}>
              <PhotoButton
                item={item}
                i={i}
                onOpen={onOpen}
                sizes={`${Math.round(52 * imageRatio(item.image))}vh`}
                className="h-[52vh]"
                imgClassName="h-full w-auto transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </li>
          ))}
        </motion.ul>
        <div aria-hidden className="mx-auto h-1.5 w-[min(60vw,520px)] overflow-hidden rounded-full bg-kertas/15">
          <motion.div className="h-full origin-left rounded-full bg-seed" style={{ scaleX: bar }} />
        </div>
      </div>
    </div>
  )
}

function SwipeTrack({ onOpen }) {
  return (
    <div className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Heading />
      </div>
      <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-4 sm:gap-6 sm:px-8">
        {galeri.items.map((item, i) => (
          <li key={item.image} className="snap-start">
            <PhotoButton
              item={item}
              i={i}
              onOpen={onOpen}
              sizes="(min-width: 640px) 380px, 78vw"
              className="w-[78vw] max-w-[380px]"
              imgClassName="aspect-[3/4] w-full object-cover"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
