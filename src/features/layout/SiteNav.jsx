import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa'
import { LuMenu } from 'react-icons/lu'
import { Logo } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { contact, nav, navCta } from '@/content/site'
import { waLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { useLenisPause } from '@/hooks/useLenisPause'
import { useScrollTo } from '@/hooks/useScrollTo'

/**
 * Navigasi tetap di atas. Section yang sedang dibaca disorot (IntersectionObserver, bukan per frame).
 * Di bawah 1280 px menu dilipat ke Sheet (panel samping).
 */
export function SiteNav() {
  const [active, setActive] = useState(null)
  const [open, setOpen] = useState(false)
  const scrollTo = useScrollTo()
  useLenisPause(open)

  useEffect(() => {
    const ids = ['beranda', ...nav.map((n) => n.id), navCta.id]
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id)
        })
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    // tunggu Sheet menutup supaya Lenis aktif lagi
    setTimeout(() => scrollTo(id), open ? 320 : 0)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-kertas px-2 py-1.5 text-cokelat shadow-[0_10px_30px_-18px_rgba(61,31,18,0.6)] ring-1 ring-cokelat/10"
      >
        <a href="#beranda" onClick={(e) => go(e, 'beranda')} aria-label="BoomBoo, kembali ke atas" className="shrink-0 rounded-full px-3 py-2">
          <Logo color="boomred" eager alt="" className="w-[104px] sm:w-[118px]" />
        </a>

        <ul className="hidden items-center xl:flex">
          {nav.map((n) => {
            const on = active === n.id
            return (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => go(e, n.id)}
                  aria-current={on ? 'true' : undefined}
                  className={cn(
                    'relative block rounded-full px-3 py-2.5 text-[0.92rem] font-bold transition-colors',
                    on ? 'text-kertas' : 'hover:text-boom',
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-boom"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-1.5">
          <ButtonLink href={`#${navCta.id}`} onClick={(e) => go(e, navCta.id)} className="px-4 sm:px-5">
            <FaWhatsapp aria-hidden className="size-5" />
            {navCta.label}
          </ButtonLink>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Buka menu"
                className="tap-clean grid size-11 place-items-center rounded-full ring-1 ring-cokelat/15 transition hover:bg-seed active:scale-90 xl:hidden"
              >
                <LuMenu aria-hidden className="size-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetHeader className="pt-6">
                <SheetTitle className="font-heading text-4xl font-normal text-boom">Menu</SheetTitle>
                <SheetDescription>Pilih bagian yang mau kamu lihat.</SheetDescription>
              </SheetHeader>
              <ul className="flex flex-col gap-1 px-3">
                {nav.map((n) => {
                  const on = active === n.id
                  return (
                    <li key={n.id}>
                      <a
                        href={`#${n.id}`}
                        onClick={(e) => go(e, n.id)}
                        aria-current={on ? 'true' : undefined}
                        className={cn(
                          'tap-clean flex min-h-12 items-center rounded-2xl px-4 text-lg font-bold transition-colors active:scale-[0.98]',
                          on ? 'bg-boom text-kertas' : 'hover:bg-seed/60',
                        )}
                      >
                        {n.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-auto flex flex-col gap-2 p-5">
                <ButtonLink href={waLink()} target="_blank" rel="noopener noreferrer" size="lg">
                  <FaWhatsapp aria-hidden className="size-5" />
                  Chat WhatsApp
                </ButtonLink>
                <div className="grid grid-cols-2 gap-2">
                  <ButtonLink href={contact.instagram.url} target="_blank" rel="noopener noreferrer" variant="seed">
                    <FaInstagram aria-hidden className="size-5" />
                    Instagram
                  </ButtonLink>
                  <ButtonLink href={contact.tiktok.url} target="_blank" rel="noopener noreferrer" variant="seed">
                    <FaTiktok aria-hidden className="size-5" />
                    TikTok
                  </ButtonLink>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
