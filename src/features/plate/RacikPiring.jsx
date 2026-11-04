import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { Img } from '@/components/brand/Img'
import { Siluet } from '@/components/brand/Siluet'
import { SectionHeading } from '@/components/brand/SectionHeading'
import { ButtonLink } from '@/components/ui/button'
import { products, racik } from '@/content/site'
import { waLink, waProductLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

const ORANYE = '#CD6F3B'
const KREM = '#F9F6D8'

/**
 * Siluet sementara untuk Mie dan Telur (belum ada ikon resmi).
 * Dibuat sederhana dengan gaya siluet solid yang sama. Perlu dicek/diganti ilustrator brand.
 */
function MieIcon({ className }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M58 46 L86 10" stroke={ORANYE} strokeWidth="6" strokeLinecap="round" />
      <path d="M66 48 L94 16" stroke={ORANYE} strokeWidth="6" strokeLinecap="round" />
      <path
        d="M20 50 C24 36 30 36 34 50 C38 36 44 36 48 50 C52 36 58 36 62 50 C66 36 72 36 76 50"
        fill="none"
        stroke={ORANYE}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M8 52 H92 C92 76 74 90 50 90 C26 90 8 76 8 52 Z" fill={ORANYE} />
      <rect x="36" y="89" width="28" height="6" rx="3" fill={ORANYE} />
    </svg>
  )
}

function TelurIcon({ className }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M50 10 C72 8 90 24 88 44 C94 64 80 88 56 88 C34 94 10 80 12 56 C6 34 26 12 50 10 Z" fill={ORANYE} />
      <circle cx="52" cy="50" r="18" fill={KREM} />
      <circle cx="52" cy="50" r="11" fill={ORANYE} />
    </svg>
  )
}

function BaseIcon({ base, className }) {
  if (base.icon === 'mie') return <MieIcon className={className} />
  if (base.icon === 'telur') return <TelurIcon className={className} />
  return <img src={base.icon} alt="" className={cn('object-contain', className)} />
}

const DOLLOP_COLOR = { abon: '#885645', 'chili-oil': '#A42B3E' }
const DOLLOPS = [
  { x: -14, y: -8, s: 1 },
  { x: 10, y: -14, s: 0.8 },
  { x: 2, y: 6, s: 1.1 },
  { x: -6, y: 16, s: 0.7 },
  { x: 18, y: 4, s: 0.75 },
]

/**
 * INTERAKSI 8 · Racik Piringmu
 * Pilih dasar makanan + produk → piring tersusun dengan animasi (ikon jatuh, jar masuk, sambal ditabur)
 * dan muncul saran yang jujur + tombol WhatsApp untuk produk itu.
 */
export function RacikPiring() {
  const reduced = useReducedMotion()
  const [baseId, setBaseId] = useState(null)
  const [productId, setProductId] = useState(null)
  const base = racik.bases.find((b) => b.id === baseId)
  const product = products.find((p) => p.id === productId)
  // Semua produk BoomBoo saat ini mengandung cabai (Abon: manis pedas), jadi cabai kecil muncul begitu produk dipilih
  const spicy = Boolean(product)

  let line = racik.empty
  if (base && !product) line = `${base.line} ${racik.waitProduct}`
  if (!base && product) line = racik.empty
  if (base && product) {
    line = `${base.line} ${racik.productLines[product.series]}${product.level === 4 ? ` ${racik.level4}` : ''}`
  }

  const spring = reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 18 }

  return (
    <section id="racik" aria-labelledby="racik-title" className="relative overflow-hidden bg-kertas py-20 text-cokelat sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionHeading id="racik-title" title={racik.title} intro={racik.intro} titleClassName="text-boom" />

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 font-sub text-lg font-bold">{racik.stepBase}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {racik.bases.map((b) => {
                const on = b.id === baseId
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setBaseId(b.id)}
                    className={cn(
                      'tap-clean flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl p-2 font-bold transition-colors active:scale-95',
                      on ? 'bg-abon-krem ring-[3px] ring-boom' : 'bg-putih ring-2 ring-cokelat/10 hover:ring-cokelat/30',
                    )}
                  >
                    <BaseIcon base={b} className="size-11" />
                    {b.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 font-sub text-lg font-bold">{racik.stepProduct}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {products.map((p) => {
                const on = p.id === productId
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setProductId(p.id)}
                    className={cn(
                      'tap-clean flex min-h-14 items-center gap-3 rounded-2xl p-2 pr-3 text-left transition-colors active:scale-[0.98]',
                      on ? 'bg-boom text-putih' : 'bg-putih ring-2 ring-cokelat/10 hover:ring-cokelat/30',
                    )}
                  >
                    <span className="size-11 shrink-0 overflow-hidden rounded-xl bg-boom">
                      <Img name={p.image} alt="" sizes="44px" className="size-full object-cover" />
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span className="text-[0.92rem] font-bold">{p.name}</span>
                      {p.levelText && <span className={cn('text-xs', on ? 'text-putih/90' : 'text-cokelat/70')}>{p.levelText}</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        </div>

        {/* Piring */}
        <div className="flex flex-col items-center gap-6 lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-square w-full max-w-[460px]">
            <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden>
              <circle cx="200" cy="208" r="188" fill="#3D1F12" opacity="0.08" />
              <circle cx="200" cy="200" r="188" fill="#FFFFFF" />
              <circle cx="200" cy="200" r="150" fill="#F9F6D8" />
              <circle cx="200" cy="200" r="168" fill="none" stroke="#E43222" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
            </svg>

            <AnimatePresence mode="popLayout">
              {base && (
                <motion.div
                  key={base.id}
                  className="absolute inset-[24%] flex items-center justify-center"
                  initial={{ y: -160, opacity: 0, scale: 0.6, rotate: -14 }}
                  animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ y: 40, opacity: 0, scale: 0.7 }}
                  transition={spring}
                >
                  <BaseIcon base={base} className="size-full" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sambal ditabur ke atas dasar */}
            <AnimatePresence>
              {base &&
                product &&
                DOLLOPS.map((d, i) => (
                  <motion.span
                    key={`${base.id}-${product.id}-${i}`}
                    aria-hidden
                    className="absolute top-1/2 left-1/2 size-[6%] rounded-full"
                    style={{ backgroundColor: DOLLOP_COLOR[product.series] ?? '#E43222', marginLeft: `${d.x}%`, marginTop: `${d.y}%` }}
                    initial={{ y: -120, opacity: 0, scale: 0 }}
                    animate={{ y: 0, opacity: 1, scale: d.s }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={reduced ? { duration: 0 } : { ...spring, delay: 0.25 + i * 0.07 }}
                  />
                ))}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {product && (
                <motion.div
                  key={product.id}
                  className="absolute right-[-2%] bottom-[2%] w-[34%] overflow-hidden rounded-full bg-boom ring-[6px] ring-putih shadow-[0_16px_30px_-16px_rgba(61,31,18,0.8)]"
                  initial={{ x: 120, opacity: 0, scale: 0.6 }}
                  animate={{ x: 0, opacity: 1, scale: 1 }}
                  exit={{ x: 60, opacity: 0, scale: 0.6 }}
                  transition={spring}
                >
                  <Img name={product.image} alt={product.name} sizes="160px" className="aspect-square w-full object-cover" />
                </motion.div>
              )}
            </AnimatePresence>

            {spicy && (
              <Siluet name="cabai" className="absolute top-[6%] left-[8%] w-[8%] -rotate-[20deg] text-boom" />
            )}
          </div>

          <div aria-live="polite" className="min-h-[5.5rem] max-w-md text-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="text-xl leading-snug font-bold"
              >
                {line}
              </motion.p>
            </AnimatePresence>
          </div>

          <ButtonLink
            href={product ? waProductLink(product) : waLink()}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            className={cn(!product && 'opacity-80')}
          >
            <FaWhatsapp aria-hidden className="size-5" />
            {racik.cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
