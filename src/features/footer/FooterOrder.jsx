import { FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa'
import { LuKeyboard } from 'react-icons/lu'
import { Logo } from '@/components/brand/Logo'
import { DiamondBorder } from '@/components/brand/DiamondBorder'
import { Siluet } from '@/components/brand/Siluet'
import { ButtonLink } from '@/components/ui/button'
import { contact, footer } from '@/content/site'
import { waLink } from '@/lib/whatsapp'
import { useFinePointer } from '@/hooks/useMediaQuery'
import { Magnetic } from './Magnetic'

/**
 * INTERAKSI 12 · Footer & pesan
 * Tombol WhatsApp, Instagram, TikTok dengan efek magnetis (mouse). Petunjuk easter egg B-O-O-M.
 */
export function FooterOrder() {
  const fine = useFinePointer()
  const links = [
    { href: waLink(), label: footer.whatsapp, sub: contact.whatsapp.display, icon: FaWhatsapp, variant: 'paper' },
    { href: contact.instagram.url, label: footer.instagram, sub: contact.instagram.handle, icon: FaInstagram, variant: 'seed' },
    { href: contact.tiktok.url, label: footer.tiktok, sub: contact.tiktok.handle, icon: FaTiktok, variant: 'seed' },
  ]

  return (
    <footer id="pesan" aria-labelledby="pesan-title" className="focus-light relative overflow-hidden bg-boom text-kertas">
      <DiamondBorder color="#F8F4EA" size={12} className="pt-6" />
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 pt-16 pb-10 sm:px-8 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div className="flex flex-col items-start gap-5">
            <Logo color="putih" className="mb-4 w-[clamp(200px,28vw,360px)]" />
            <h2 id="pesan-title" className="font-heading text-[clamp(3rem,8vw,6.4rem)] leading-[0.86]">
              {footer.title}
            </h2>
            <p className="max-w-md text-lg leading-relaxed">{footer.text}</p>
          </div>

          <ul className="flex flex-col gap-4">
            {links.map(({ href, label, sub, icon: Icon, variant }) => (
              <li key={label}>
                <Magnetic className="w-[calc(100%+2rem)] max-w-[30rem]">
                  <ButtonLink
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant={variant}
                    size="lg"
                    className="w-full justify-start gap-4 rounded-3xl py-4 text-left"
                  >
                    <Icon aria-hidden className="size-7" />
                    <span className="flex flex-col">
                      <span className="text-lg">{label}</span>
                      <span className="text-sm font-normal opacity-80">{sub}</span>
                    </span>
                  </ButtonLink>
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t border-kertas/25 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 font-heading text-3xl text-seed">
            <Siluet name="cabai" className="h-8 text-kertas" />
            {footer.thanks}
          </p>
          <div className="flex flex-col gap-1 text-sm text-kertas/85 sm:items-end">
            {fine && (
              <p className="flex items-center gap-2">
                <LuKeyboard aria-hidden className="size-4" />
                {footer.egg}
              </p>
            )}
            <p>{footer.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
