import { cn } from '@/lib/utils'

/** Tanda ✱ ala pita "GURIH ✱ NAGIH". Digambar sebagai SVG karena font Anak Cakep tidak punya glyph ini. */
export function Asterisk({ className, title }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('inline-block size-[0.8em] shrink-0 align-[-0.05em]', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="currentColor"
    >
      {[0, 45, 90, 135].map((deg) => (
        <rect key={deg} x="10" y="1" width="4" height="22" rx="2" transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  )
}
