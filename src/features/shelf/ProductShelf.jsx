import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react'
import { LuArrowLeft, LuArrowRight, LuHand } from 'react-icons/lu'
import { Img } from '@/components/brand/Img'
import { SectionHeading } from '@/components/brand/SectionHeading'
import { DiamondBorder } from '@/components/brand/DiamondBorder'
import { Button } from '@/components/ui/button'
import { products, rak, series, seriesLabel } from '@/content/site'
import { clamp, cn } from '@/lib/utils'
import { useFinePointer } from '@/hooks/useMediaQuery'
import { useProductDialog } from './ProductDialog'

const GAP = 24

/**
 * INTERAKSI 3 · Rak Produk
 * Mouse: rak diseret (drag dengan batas) + tombol kiri/kanan + geser horizontal touchpad.
 * Layar sentuh: geser native dengan snap. Chip seri menyaring produk dengan animasi tata letak.
 * Klik kartu = dialog detail (lihat ProductDialog.jsx).
 */
export function ProductShelf() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const { openProduct } = useProductDialog()
  const [filter, setFilter] = useState('semua')
  const items = filter === 'semua' ? products : products.filter((p) => p.series === filter)

  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const x = useMotionValue(0)
  const draggedRef = useRef(false)
  const [minX, setMinX] = useState(0)
  const minXRef = useRef(0)
  const [edge, setEdge] = useState({ start: true, end: true })
  const edgeRef = useRef(edge)

  const updateEdge = useCallback((start, end) => {
    if (start === edgeRef.current.start && end === edgeRef.current.end) return
    edgeRef.current = { start, end }
    setEdge(edgeRef.current)
  }, [])

  // Ukur lebar rak (berubah saat filter atau layar berubah)
  useEffect(() => {
    const vp = viewportRef.current
    const tr = trackRef.current
    if (!vp || !tr) return
    const measure = () => {
      const m = Math.min(0, vp.clientWidth - tr.scrollWidth)
      minXRef.current = m
      setMinX(m)
      if (fine) {
        if (x.get() < m) x.set(m)
        updateEdge(x.get() > -4, x.get() < m + 4)
      } else {
        updateEdge(vp.scrollLeft < 4, vp.scrollLeft > vp.scrollWidth - vp.clientWidth - 4)
      }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(vp)
    ro.observe(tr)
    return () => ro.disconnect()
  }, [fine, x, updateEdge, items.length])

  useMotionValueEvent(x, 'change', (v) => {
    if (fine) updateEdge(v > -4, v < minXRef.current + 4)
  })

  // Ganti filter: kembali ke awal rak
  const choose = (id) => {
    setFilter(id)
    if (fine) animate(x, 0, { type: 'spring', stiffness: 260, damping: 32 })
    else viewportRef.current?.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const step = () => {
    const first = trackRef.current?.firstElementChild
    return (first ? first.getBoundingClientRect().width : 240) + GAP
  }

  const go = (dir) => {
    if (fine) {
      const target = clamp(x.get() - dir * step() * 2, minXRef.current, 0)
      animate(x, target, { type: 'spring', stiffness: 240, damping: 32 })
    } else {
      viewportRef.current?.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' })
    }
  }

  const onWheel = (e) => {
    if (!fine || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    x.set(clamp(x.get() - e.deltaX, minXRef.current, 0))
  }

  // Keyboard (Tab) ke kartu yang tersembunyi: geser rak supaya kartunya terlihat
  const ensureVisible = (el) => {
    const vp = viewportRef.current
    if (!fine || !vp) return
    vp.scrollLeft = 0 // browser kadang menggulir kontainer overflow-hidden saat fokus; kita pakai transform saja
    const v = vp.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    let target = x.get()
    if (r.right > v.right - 16) target -= r.right - v.right + 32
    else if (r.left < v.left + 16) target += v.left - r.left + 32
    else return
    animate(x, clamp(target, minXRef.current, 0), { type: 'spring', stiffness: 260, damping: 32 })
  }

  const canDrag = fine && minX < 0

  return (
    <section id="rak" aria-labelledby="rak-title" className="relative overflow-hidden bg-kertas py-20 text-cokelat sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading id="rak-title" title={rak.title} intro={rak.intro} titleClassName="text-boom" />
        <div className="flex items-center gap-3">
          <p className="hidden items-center gap-2 text-sm font-bold text-cokelat/70 sm:flex">
            <LuHand aria-hidden className="size-4" />
            {fine ? rak.dragHint : rak.swipeHint}
          </p>
          <Button variant="dark" size="icon" aria-label={rak.prev} disabled={edge.start} onClick={() => go(-1)}>
            <LuArrowLeft aria-hidden className="size-5" />
          </Button>
          <Button variant="dark" size="icon" aria-label={rak.next} disabled={edge.end} onClick={() => go(1)}>
            <LuArrowRight aria-hidden className="size-5" />
          </Button>
        </div>
      </div>

      {/* Chip filter seri */}
      <LayoutGroup id="rak-filter">
        <div role="group" aria-label={rak.filterLabel} className="no-scrollbar mx-auto mt-8 flex max-w-7xl gap-2 overflow-x-auto px-5 pb-2 sm:px-8">
          {series.map((s) => {
            const active = filter === s.id
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(s.id)}
                className={cn(
                  'tap-clean relative min-h-11 shrink-0 rounded-full px-4 text-[0.95rem] font-bold transition-colors active:scale-95',
                  active ? 'text-kertas' : 'text-cokelat ring-2 ring-cokelat/15 hover:bg-seed/60',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="rak-chip"
                    className="absolute inset-0 rounded-full bg-boom"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{s.label}</span>
              </button>
            )
          })}
        </div>
      </LayoutGroup>

      {/* Rak */}
      <div
        ref={viewportRef}
        onWheel={onWheel}
        onScroll={(e) => {
          if (fine) return
          const el = e.currentTarget
          updateEdge(el.scrollLeft < 4, el.scrollLeft > el.scrollWidth - el.clientWidth - 4)
        }}
        className={cn(
          'mt-8 max-w-[100vw]',
          fine ? 'overflow-hidden' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-px-5',
        )}
      >
        <motion.ul
          ref={trackRef}
          drag={canDrag ? 'x' : false}
          dragConstraints={{ left: minX, right: 0 }}
          dragElastic={0.12}
          onPointerDownCapture={() => (draggedRef.current = false)}
          onDragStart={() => (draggedRef.current = true)}
          style={fine ? { x } : undefined}
          className={cn(
            'flex w-max gap-6 px-5 pt-2 pb-6 sm:px-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]',
            canDrag && 'cursor-grab active:cursor-grabbing',
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((p) => (
              <motion.li
                key={p.id}
                layout={!reduced}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                onFocus={(e) => ensureVisible(e.currentTarget)}
                className="w-[70vw] max-w-[260px] shrink-0 snap-start sm:w-[240px]"
              >
                <ProductCard
                  product={p}
                  onOpen={() => {
                    if (draggedRef.current) return
                    openProduct(p.id)
                  }}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      {/* Papan rak */}
      <div aria-hidden className="mx-5 -mt-3 sm:mx-8 lg:mx-auto lg:max-w-7xl">
        <DiamondBorder color="#E43222" size={12} />
        <div className="h-4 rounded-b-xl bg-cokelat" />
      </div>
    </section>
  )
}

function ProductCard({ product, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${[product.name, product.levelText].filter(Boolean).join(', ')}. ${rak.seeDetail}`}
      className="group tap-clean block w-full rounded-[1.7rem] text-left transition-transform duration-200 active:scale-[0.97]"
    >
      <div className="relative overflow-hidden rounded-[1.6rem] bg-boom shadow-[0_18px_30px_-20px_rgba(61,31,18,0.7)] transition-transform duration-300 group-hover:-translate-y-2">
        <Img
          name={product.image}
          alt=""
          sizes="(min-width: 640px) 240px, 70vw"
          className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.level && (
          <span className="absolute top-3 left-3 rounded-full bg-kertas px-3 py-1.5 text-xs font-bold text-cokelat">
            Level {product.level}
          </span>
        )}
        {product.reveal && (
          <span className="absolute top-3 right-3 rounded-full bg-seed px-3 py-1.5 text-xs font-bold text-cokelat">Intip isinya</span>
        )}
      </div>
      <div className="px-1 pt-4">
        <p className="font-sub text-[0.78rem] font-bold tracking-[0.14em] text-boom uppercase">{seriesLabel[product.series]}</p>
        <h3 className="mt-1 text-lg leading-snug font-bold">{product.name}</h3>
        <p className="mt-1 text-sm text-cokelat/75">{[product.levelText, product.netto].filter(Boolean).join(' · ') || product.pack}</p>
      </div>
    </button>
  )
}
