import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Img } from '@/components/brand/Img'
import { galeri } from '@/content/site'
import { useLenisPause } from '@/hooks/useLenisPause'

/**
 * INTERAKSI 10b · Lightbox galeri
 * Tombol kiri/kanan, tombol panah keyboard, dan geser (swipe/drag) foto. Esc menutup.
 */
export function Lightbox({ items, index, onIndexChange }) {
  const reduced = useReducedMotion()
  const open = index !== null
  const [dir, setDir] = useState(1)
  useLenisPause(open)
  const total = items.length
  const item = open ? items[index] : null

  const go = (d) => {
    setDir(d)
    onIndexChange((i) => (i + d + total) % total)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogContent
        closeLabel={galeri.close}
        overlayClassName="bg-cokelat/95"
        className="h-[100svh] w-screen max-w-none grid-rows-[1fr_auto] gap-3 rounded-none bg-transparent p-3 text-kertas shadow-none sm:p-6"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
      >
        <div className="relative flex min-h-0 items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            {item && (
              <motion.div
                key={item.image}
                custom={dir}
                className="flex h-full w-full touch-pan-y items-center justify-center"
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 120 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir * -120 }}
                transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                drag={reduced ? false : 'x'}
                dragSnapToOrigin
                dragElastic={0.5}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70 || info.velocity.x < -500) go(1)
                  else if (info.offset.x > 70 || info.velocity.x > 500) go(-1)
                }}
              >
                <Img
                  name={item.image}
                  alt={item.caption}
                  sizes="100vw"
                  eager
                  className="max-h-[calc(100svh-9rem)] w-auto max-w-full rounded-2xl object-contain select-none"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={galeri.prev}
            className="tap-clean absolute top-1/2 left-1 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-kertas text-cokelat shadow-lg active:scale-90 sm:left-3 sm:size-14"
          >
            <LuChevronLeft aria-hidden className="size-7" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={galeri.next}
            className="tap-clean absolute top-1/2 right-1 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-kertas text-cokelat shadow-lg active:scale-90 sm:right-3 sm:size-14"
          >
            <LuChevronRight aria-hidden className="size-7" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-1 pb-2 text-center">
          <DialogTitle className="text-base font-bold sm:text-lg">{item?.caption}</DialogTitle>
          <DialogDescription className="text-sm text-kertas/80">
            {open && galeri.counter(index + 1, total)} · {galeri.swipeHint}
          </DialogDescription>
        </div>
      </DialogContent>
    </Dialog>
  )
}
