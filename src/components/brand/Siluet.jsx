import { cn } from '@/lib/utils'

const ICONS = {
  cabai: { src: '/brand/cabai-boomred.svg', ratio: 648 / 904 },
  percikan: { src: '/brand/percikan-boomred.svg', ratio: 976 / 896 },
}

/**
 * Ikon siluet brand (cabai / percikan) yang warnanya mengikuti `color` teks (currentColor),
 * memakai CSS mask dari file master. Dipakai supaya cabai bisa Boom Red di atas kertas
 * dan Kertas di atas Boom Red, sesuai aturan brand. Hanya untuk ikon, BUKAN logo/maskot.
 */
export function Siluet({ name = 'cabai', className, label, style }) {
  const icon = ICONS[name]
  const mask = `url(${icon.src}) center / contain no-repeat`
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('inline-block bg-current', className)}
      style={{ aspectRatio: icon.ratio, mask, WebkitMask: mask, ...style }}
    />
  )
}
