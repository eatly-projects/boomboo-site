import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ButtonLink } from '@/components/ui/button'
import { Img } from '@/components/brand/Img'
import { Siluet } from '@/components/brand/Siluet'
import { detail, productById, seriesLabel } from '@/content/site'
import { waProductLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { useLenisPause } from '@/hooks/useLenisPause'
import { RevealSlider } from './RevealSlider'

const ProductDialogContext = createContext({ openProduct: () => {} })

/** Buka detail produk dari section mana pun: const { openProduct } = useProductDialog(); openProduct('cumi-4') */
export const useProductDialog = () => useContext(ProductDialogContext)

export function ProductDialogProvider({ children }) {
  const [id, setId] = useState(null)
  const [open, setOpen] = useState(false)
  useLenisPause(open)

  const openProduct = useCallback((pid) => {
    setId(pid)
    setOpen(true)
  }, [])
  const value = useMemo(() => ({ openProduct }), [openProduct])
  const product = id ? productById[id] : null

  return (
    <ProductDialogContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          closeLabel="Tutup detail produk"
          className={cn(
            'max-h-[92svh] max-w-4xl gap-0 overflow-y-auto overscroll-contain p-0 sm:rounded-[2rem]',
            product?.series === 'abon' && 'series-abon',
          )}
        >
          {product && <ProductDetail product={product} />}
        </DialogContent>
      </Dialog>
    </ProductDialogContext.Provider>
  )
}

/**
 * INTERAKSI 3c · Detail produk (dialog)
 * Foto atau slider "Buka tutupnya", nama, level, netto, saran pasangan makan, dan tombol WhatsApp.
 */
function ProductDetail({ product }) {
  const label = [product.name, product.levelText].filter(Boolean).join(', ')
  const cabai = product.level === 4 ? 2 : product.level === 2 || product.series === 'abon' ? 1 : 0

  return (
    <div className="grid md:grid-cols-[1.05fr_1fr]">
      <div className="relative overflow-hidden bg-boom md:rounded-l-[2rem]">
        {product.reveal ? (
          <div className="flex h-full flex-col">
            <RevealSlider
              closed={product.reveal.closed}
              open={product.reveal.open}
              altClosed={`${label}, tertutup`}
              altOpen={`${label}, tutup terbuka memperlihatkan isinya`}
            />
            <p className="bg-cokelat px-5 py-3 text-sm font-bold text-kertas">
              {detail.reveal}: {detail.revealHint}
            </p>
          </div>
        ) : (
          <Img
            name={product.image}
            alt={label}
            sizes="(min-width: 768px) 460px, 100vw"
            className="aspect-[4/5] w-full object-cover md:aspect-auto md:h-full"
          />
        )}
      </div>

      <div className="flex flex-col gap-5 p-6 pt-7 sm:p-8">
        <p className="font-sub text-sm font-bold tracking-[0.16em] text-boom uppercase">{seriesLabel[product.series]}</p>
        <DialogTitle className="-mt-2 pr-10 font-heading text-[clamp(2.1rem,4.6vw,3.2rem)] leading-[0.92] font-normal">
          {product.name}
        </DialogTitle>

        {product.levelText && (
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-cokelat px-4 py-2 font-sub text-sm font-bold text-kertas">{product.levelText}</span>
            {cabai > 0 && (
              <span className="flex gap-1 text-boom" aria-hidden>
                {Array.from({ length: cabai }, (_, i) => (
                  <Siluet key={i} name="cabai" className="h-7" />
                ))}
              </span>
            )}
          </div>
        )}

        <DialogDescription className="text-base leading-relaxed text-cokelat/85">{product.desc}</DialogDescription>

        <dl className="grid grid-cols-2 gap-3">
          {product.netto && (
            <div className="rounded-2xl bg-seed/60 p-4">
              <dt className="font-sub text-xs font-bold tracking-[0.14em] uppercase opacity-75">{detail.netto}</dt>
              <dd className="mt-1 text-lg font-bold">{product.netto}</dd>
            </div>
          )}
          <div className="rounded-2xl bg-seed/60 p-4">
            <dt className="font-sub text-xs font-bold tracking-[0.14em] uppercase opacity-75">{detail.pack}</dt>
            <dd className="mt-1 text-lg font-bold">{product.pack}</dd>
          </div>
        </dl>

        <div>
          <p className="font-sub text-xs font-bold tracking-[0.14em] uppercase opacity-75">{detail.pairing}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {product.pairing.map((p) => (
              <li key={p} className="rounded-full px-3.5 py-1.5 text-sm font-bold ring-2 ring-cokelat/15">
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <ButtonLink href={waProductLink(product)} target="_blank" rel="noopener noreferrer" size="lg" className="w-full">
            <FaWhatsapp aria-hidden className="size-5" />
            {detail.cta}
          </ButtonLink>
          <p className="text-center text-sm text-cokelat/70">{detail.ctaNote}</p>
        </div>
      </div>
    </div>
  )
}
