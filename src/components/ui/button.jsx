import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// Semua tombol minimal 44px tingginya dan mengecil sedikit saat ditekan (umpan balik sentuh).
const buttonVariants = cva(
  'tap-clean inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[0.95rem] leading-tight font-bold transition-[background-color,color,transform,box-shadow] duration-200 select-none active:scale-95 disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-boom text-putih hover:bg-[#c83c32]',
        paper: 'bg-kertas text-cokelat hover:bg-seed',
        dark: 'bg-cokelat text-kertas hover:bg-cokelat/90',
        outline: 'bg-transparent text-current ring-2 ring-current/80 ring-inset hover:bg-current/10',
        ghost: 'bg-transparent text-current hover:bg-current/10',
        seed: 'bg-seed text-cokelat hover:bg-kertas',
      },
      size: {
        md: 'min-h-11 px-5 py-2',
        lg: 'min-h-13 px-6 py-3 text-base',
        icon: 'size-11 px-0',
        iconLg: 'size-13 px-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

function Button({ className, variant, size, ...props }) {
  return <button type="button" data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

/** Link yang tampil seperti tombol (untuk WhatsApp, Instagram, dll). */
function ButtonLink({ className, variant, size, ...props }) {
  return <a data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, ButtonLink, buttonVariants }
