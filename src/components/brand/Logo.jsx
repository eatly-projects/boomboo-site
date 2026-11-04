import { cn } from '@/lib/utils'

const FILES = {
  boomred: '/brand/logo-boomred.svg',
  putih: '/brand/logo-putih.svg',
  krem: '/brand/logo-krem.svg',
}

/**
 * Logo BOOMBOO dari file master.
 * ATURAN: jangan beri rotate/skew/scale-x negatif/filter/shadow/gradient.
 * Warna yang boleh: boomred (di atas kertas/putih/seed), putih atau krem (di atas Boom Red / warna gelap).
 * Pembungkus `data-logo` dipakai sistem partikel: area logo + area aman (1x lebar huruf "M",
 * kira-kira 14% lebar logo) tidak pernah dilewati partikel. Beri jarak kosong di sekitarnya di layout.
 */
export function Logo({ color = 'boomred', className, imgClassName, eager = false, alt = 'BoomBoo' }) {
  return (
    <span data-logo className={cn('inline-block', className)}>
      <img
        src={FILES[color] ?? FILES.boomred}
        width={740}
        height={174}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        draggable={false}
        className={cn('block h-auto w-full', imgClassName)}
      />
    </span>
  )
}
