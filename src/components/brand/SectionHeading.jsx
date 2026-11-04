import { cn } from '@/lib/utils'

/** Judul section: label kecil + judul besar (huruf judul seri/inti) + pengantar. */
export function SectionHeading({ id, eyebrow, title, intro, align = 'left', className, titleClassName, introClassName, as: Tag = 'h2' }) {
  return (
    <header className={cn('flex flex-col gap-3', align === 'center' && 'items-center text-center', className)}>
      {eyebrow && <p className="font-sub text-sm font-bold tracking-[0.18em] uppercase opacity-80">{eyebrow}</p>}
      <Tag id={id} className={cn('font-heading text-[clamp(2.6rem,7.2vw,5.6rem)] leading-[0.9]', titleClassName)}>
        {title}
      </Tag>
      {intro && <p className={cn('max-w-xl text-[1.05rem] leading-relaxed opacity-90 md:text-lg', introClassName)}>{intro}</p>}
    </header>
  )
}
