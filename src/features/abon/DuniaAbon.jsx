import { useEffect, useRef, useState } from 'react'
import { motion, useAnimate, useInView, useReducedMotion } from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { LuMousePointer2, LuPointer } from 'react-icons/lu'
import { Logo } from '@/components/brand/Logo'
import { Img } from '@/components/brand/Img'
import { Siluet } from '@/components/brand/Siluet'
import { ButtonLink } from '@/components/ui/button'
import { abon, productById } from '@/content/site'
import { waProductLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { useFinePointer } from '@/hooks/useMediaQuery'
import { PouchTilt } from './PouchTilt'

/**
 * INTERAKSI 6 · Dunia Abon (retro diner)
 * - Huruf khusus seri Abon (Comicy, Bear Days, Inter) lewat kelas .series-abon. Tidak dicampur font inti.
 * - Pola sketsa tuna hanya di sepertiga atas, warna Sketsa Tuna di atas Krem Pouch.
 * - Tab "cara menikmati" (ikon resmi) mengganti foto makanan dengan crossfade.
 * - Si Tuna Koki melambai lewat rotasi utuh (tidak pernah dideformasi). Ia gambar terbesar di section ini.
 */
export function DuniaAbon() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const regionRef = useRef(null)
  const [active, setActive] = useState(abon.ways[0].id)
  const tabRefs = useRef([])
  const product = productById.abon
  const way = abon.ways.find((w) => w.id === active)

  const onTabKey = (e, i) => {
    const n = abon.ways.length
    let next = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = n - 1
    if (next === null) return
    e.preventDefault()
    setActive(abon.ways[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section
      id="abon"
      ref={regionRef}
      aria-labelledby="abon-title"
      className="series-abon relative isolate overflow-hidden bg-abon-krem text-kecap"
      style={{ '--focus': '#CD6F3B' }}
    >
      {/* Pola sketsa tuna: hanya sepertiga atas */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(34%,440px)]"
        style={{
          backgroundImage: 'url(/brand/abon-pola-tuna.webp)',
          backgroundSize: '440px auto',
          maskImage: 'linear-gradient(to bottom, white 55%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, white 55%, transparent)',
        }}
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-20 pb-8 sm:px-8 sm:pt-28 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
        {/* Kiri: susunan nama resmi + cara menikmati */}
        <div className="flex flex-col gap-7">
          <p className="w-fit rounded-full bg-abon-krem px-4 py-1.5 font-sub text-base tracking-[0.08em] text-kecap uppercase ring-2 ring-abon/40">
            {abon.eyebrow}
          </p>

          {/* Lockup: logo (L) → FISH FLOSS 2,3L → judul 1,5L → pita 1,5L → tagline 1,15L, rata tengah */}
          <div className="flex flex-col items-center self-start" style={{ '--L': 'clamp(132px, 15vw, 190px)' }}>
            <Logo color="boomred" className="w-[var(--L)]" />
            <h2 id="abon-title" className="mt-[calc(var(--L)*0.235)]">
              <img
                src="/brand/fish-floss-oranye-abon.svg"
                width={1164}
                height={395}
                alt="Fish Floss, Abon Ikan Tuna"
                className="block h-auto w-[calc(var(--L)*2.3)]"
              />
            </h2>
            <img
              src="/brand/abon-judul.svg"
              width={772}
              height={100}
              alt=""
              className="mt-[calc(var(--L)*0.12)] block h-auto w-[calc(var(--L)*1.5)]"
            />
            <img
              src="/brand/abon-pita-rasa.svg"
              width={704}
              height={181}
              alt="Rasa manis pedas"
              className="mt-[calc(var(--L)*0.12)] block h-auto w-[calc(var(--L)*1.5)]"
            />
            <img
              src="/brand/abon-tagline.svg"
              width={593}
              height={54}
              alt="Sea-riously Good Tuna Floss"
              className="mt-[calc(var(--L)*0.05)] block h-auto w-[calc(var(--L)*1.15)]"
            />
          </div>

          <p className="max-w-md text-[1.05rem] leading-relaxed text-kecap">{abon.lead}</p>

          <div className="flex flex-col gap-3">
            <h3 className="font-sub text-2xl tracking-[0.04em] text-abon uppercase">{abon.waysTitle}</h3>
            <div role="tablist" aria-label={abon.waysTitle} className="grid grid-cols-4 gap-2 sm:gap-3">
              {abon.ways.map((w, i) => {
                const on = w.id === active
                return (
                  <button
                    key={w.id}
                    ref={(el) => (tabRefs.current[i] = el)}
                    type="button"
                    role="tab"
                    id={`abon-tab-${w.id}`}
                    aria-selected={on}
                    aria-controls="abon-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(w.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={cn(
                      'tap-clean flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl px-1 py-3 transition-colors active:scale-95',
                      on ? 'bg-abon text-abon-krem' : 'bg-abon-krem text-abon ring-2 ring-abon/25 hover:ring-abon/60',
                    )}
                  >
                    <img
                      src={`/brand/${w.icon}-${on ? 'krem' : 'oranye'}.svg`}
                      alt=""
                      width={88}
                      height={100}
                      className="h-10 w-auto sm:h-12"
                    />
                    <span className="font-sub text-[0.82rem] leading-tight tracking-[0.03em] uppercase sm:text-sm">{w.label}</span>
                  </button>
                )
              })}
            </div>
            <p aria-live="polite" className="text-[0.98rem] text-kecap">
              {way.caption}
            </p>
          </div>

          <ButtonLink href={waProductLink(product)} target="_blank" rel="noopener noreferrer" size="lg" className="w-fit">
            <FaWhatsapp aria-hidden className="size-5" />
            {abon.cta}
          </ButtonLink>
        </div>

        {/* Kanan: meja diner */}
        <div className="relative min-h-[400px] sm:min-h-[520px] lg:min-h-[600px]">
          <div
            id="abon-panel"
            role="tabpanel"
            aria-labelledby={`abon-tab-${active}`}
            className="absolute top-0 left-0 aspect-square w-[68%] overflow-hidden rounded-[2rem] bg-sketsa ring-[10px] ring-putih shadow-[0_28px_50px_-28px_rgba(136,86,69,0.9)] sm:w-[58%] lg:w-[56%]"
          >
            {abon.ways.map((w) => (
              <motion.div
                key={w.id}
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: w.id === active ? 1 : 0, scale: w.id === active || reduced ? 1 : 1.04 }}
                transition={{ duration: reduced ? 0 : 0.55, ease: 'easeOut' }}
                aria-hidden={w.id !== active}
              >
                <Img
                  name={w.image}
                  alt={w.id === active ? `Abon Ikan Tuna: ${w.caption}` : ''}
                  sizes="(min-width: 1024px) 400px, 68vw"
                  className="size-full object-cover"
                />
              </motion.div>
            ))}
          </div>

          {/* Klaim resmi (maks 1 per komposisi) */}
          <img
            src="/brand/abon-klaim.svg"
            width={415}
            height={226}
            alt="Dari ikan tuna asli"
            className="absolute top-[-4%] left-[54%] w-[30%] sm:left-[52%] sm:w-[24%]"
          />

          <PouchTilt regionRef={regionRef} className="absolute top-[40%] left-[28%] w-[30%] sm:left-[34%] sm:w-[26%] lg:top-[36%] lg:left-[31%] lg:w-[29%]" />

          {/* Cabai tanda tangan (Boom Red, kecil) */}
          <Siluet name="cabai" className="absolute top-[30%] left-[64%] w-[5%] rotate-[24deg] text-boom" />

          {!reduced && (
            <p className="absolute bottom-0 left-0 flex max-w-[60%] items-center gap-2 text-sm text-kecap">
              {fine ? <LuMousePointer2 aria-hidden className="size-4 shrink-0" /> : <LuPointer aria-hidden className="size-4 shrink-0" />}
              {fine ? abon.hintMouse : abon.hintTouch}
            </p>
          )}
        </div>
      </div>

      {/* Gelombang Cokelat Kecap sebagai alas Si Tuna Koki */}
      <div className="relative">
        <TunaKoki />
        <svg aria-hidden viewBox="0 0 1440 90" preserveAspectRatio="none" className="relative block h-[70px] w-full sm:h-[90px]">
          <path d="M0 40 Q 90 10 180 40 T 360 40 T 540 40 T 720 40 T 900 40 T 1080 40 T 1260 40 T 1440 40 L1440 90 L0 90 Z" fill="#885645" />
        </svg>
      </div>
    </section>
  )
}

/** Si Tuna Koki: melambai sesekali (rotasi utuh) saat terlihat. Ketuk = melambai lagi. */
function TunaKoki() {
  const reduced = useReducedMotion()
  const [scope, animateWave] = useAnimate()
  const inView = useInView(scope, { margin: '0px 0px -10% 0px' })

  const wave = () => {
    if (reduced || !scope.current) return
    animateWave(scope.current, { rotate: [0, -9, 7, -6, 4, 0] }, { duration: 1.5, ease: 'easeInOut' })
  }

  useEffect(() => {
    if (!inView || reduced) return
    const first = setTimeout(wave, 400)
    const id = setInterval(wave, 4200)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced])

  return (
    <button
      type="button"
      onClick={wave}
      aria-label={abon.tunaLabel}
      className="tap-clean absolute right-[4%] bottom-[38%] z-10 block h-[clamp(250px,30vw,440px)] rounded-3xl active:scale-[0.98]"
    >
      <img
        ref={scope}
        src="/brand/maskot-tuna-koki.svg"
        width={437}
        height={747}
        alt=""
        draggable={false}
        className="h-full w-auto origin-[50%_92%] select-none"
      />
    </button>
  )
}
