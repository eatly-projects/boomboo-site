import { cn } from '@/lib/utils'

/**
 * Border diamond (elemen inti "papan toko"). Satu warna di atas latar polos.
 * Dibuat dari SVG kecil yang diulang, jadi ringan.
 */
export function DiamondBorder({ color = '#E43222', size = 14, className }) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size * 1.6}' height='${size}' viewBox='0 0 16 10'><path d='M8 0 L13 5 L8 10 L3 5 Z' fill='${color}'/></svg>`
  return (
    <div
      aria-hidden
      className={cn('w-full', className)}
      style={{
        height: size,
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
        backgroundRepeat: 'repeat-x',
        backgroundSize: `${size * 1.6}px ${size}px`,
        backgroundPosition: 'center',
      }}
    />
  )
}
