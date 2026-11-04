import { useRef, useState } from 'react'
import { LuDownload, LuImagePlus, LuMinus, LuPlus, LuRotateCcw, LuRotateCw, LuShieldCheck, LuTrash2 } from 'react-icons/lu'
import { Img } from '@/components/brand/Img'
import { Logo } from '@/components/brand/Logo'
import { SectionHeading } from '@/components/brand/SectionHeading'
import { Button } from '@/components/ui/button'
import { images } from '@/content/images'
import { stiker } from '@/content/site'
import { clamp, cn } from '@/lib/utils'
import { MAX_S, MIN_S, StickerItem, StickerVisual } from './StickerItem'
import { downloadBlob, renderStickerPng } from './exportPng'

const DEFS = Object.fromEntries(stiker.stickers.map((d) => [d.id, d]))
let uidSeq = 10

const START = [
  { uid: 1, id: 'cumi', x: 0.27, y: 0.68, s: 1, r: -6 },
  { uid: 2, id: 'pill-gurih', x: 0.5, y: 0.1, s: 1, r: -4 },
  { uid: 3, id: 'cabai', x: 0.8, y: 0.3, s: 1, r: 18 },
]

/** URL ukuran terbesar dari peta gambar (untuk hasil unduhan yang tajam). */
const largestSrc = (name) => {
  const set = images[name]?.srcSet?.split(',').map((s) => s.trim().split(' ')[0])
  return set?.[set.length - 1] ?? images[name]?.src
}

/**
 * INTERAKSI 11 · Studio Stiker Boombers
 * Unggah foto (FileReader, tidak dikirim ke mana pun) atau pakai foto BoomBoo, tempel stiker,
 * geser / putar / ubah ukuran (mouse, satu jari, dua jari, atau keyboard), hapus, lalu unduh PNG.
 * Aturan brand dijaga: 1 maskot per foto, maks 2 cabai & 3 percikan, maskot tidak pernah dicerminkan,
 * watermark logo master selalu tegak.
 */
export function StudioStiker() {
  const stageRef = useRef(null)
  const fileRef = useRef(null)
  const [photo, setPhoto] = useState({ kind: 'default', name: stiker.defaults[0].image })
  const [stickers, setStickers] = useState(START)
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const [status, setStatus] = useState('idle')

  const sel = stickers.find((s) => s.uid === selected)

  const add = (id) => {
    const def = DEFS[id]
    let list = stickers
    let msg = ''
    if (def.limit && stickers.filter((s) => s.id === id).length >= def.limit) {
      setNotice(id === 'cabai' ? stiker.limitCabai : stiker.limitPercikan)
      return
    }
    if (def.mascot) {
      const old = stickers.find((s) => DEFS[s.id].mascot)
      if (old) {
        list = stickers.filter((s) => s !== old)
        msg = stiker.mascotSwap
      }
    }
    const uid = ++uidSeq
    const jitter = () => (Math.random() - 0.5) * 0.16
    const r = def.mascot ? 0 : Math.round((Math.random() - 0.5) * 24)
    setStickers([...list, { uid, id, x: 0.5 + jitter(), y: 0.5 + jitter(), s: 1, r }])
    setSelected(uid)
    setNotice(msg)
    setStatus('idle')
  }

  const commit = (uid, v) => setStickers((prev) => prev.map((s) => (s.uid === uid ? { ...s, ...v } : s)))
  const remove = (uid) => {
    setStickers((prev) => prev.filter((s) => s.uid !== uid))
    if (selected === uid) setSelected(null)
  }
  const nudge = (uid, d) =>
    setStickers((prev) =>
      prev.map((s) =>
        s.uid !== uid
          ? s
          : {
              ...s,
              x: clamp(s.x + (d.x ?? 0), 0, 1),
              y: clamp(s.y + (d.y ?? 0), 0, 1),
              s: clamp(s.s * (d.scale ?? 1), MIN_S, MAX_S),
              r: s.r + (d.r ?? 0),
            },
      ),
    )

  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhoto({ kind: 'upload', url: reader.result })
      setStatus('idle')
    }
    reader.readAsDataURL(file)
  }

  const download = async () => {
    setStatus('busy')
    try {
      const blob = await renderStickerPng({
        photoSrc: photo.kind === 'upload' ? photo.url : largestSrc(photo.name),
        stickers,
        defs: DEFS,
      })
      downloadBlob(blob, 'boombers-stiker.png')
      setStatus('ok')
    } catch {
      setStatus('fail')
    }
  }

  return (
    <section id="stiker" aria-labelledby="stiker-title" className="relative overflow-hidden bg-kertas py-20 text-cokelat sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="stiker-title" title={stiker.title} intro={stiker.intro} titleClassName="text-boom" />

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,480px)_1fr] lg:gap-14">
          {/* Panggung 4:5 */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div
              ref={stageRef}
              onPointerDown={() => setSelected(null)}
              className="relative mx-auto aspect-[4/5] w-full max-w-[480px] touch-pan-y overflow-hidden rounded-[1.6rem] bg-cokelat/10 shadow-[0_30px_60px_-36px_rgba(61,31,18,0.8)] select-none"
              style={{ containerType: 'inline-size' }}
            >
              {photo.kind === 'upload' ? (
                <img src={photo.url} alt="Foto unggahanmu" className="absolute inset-0 size-full object-cover" draggable={false} />
              ) : (
                <Img
                  name={photo.name}
                  alt="Foto BoomBoo sebagai latar"
                  sizes="(min-width: 1024px) 480px, 92vw"
                  className="absolute inset-0 size-full object-cover"
                />
              )}

              {stickers.map((st) => (
                <StickerItem
                  key={st.uid}
                  st={st}
                  def={DEFS[st.id]}
                  selected={st.uid === selected}
                  stageRef={stageRef}
                  onSelect={setSelected}
                  onCommit={commit}
                  onRemove={remove}
                  onNudge={nudge}
                />
              ))}

              {/* Pratinjau watermark: logo master putih di blok Boom Red, selalu tegak */}
              <div
                aria-hidden
                className="pointer-events-none absolute rounded-[2.5cqw] bg-boom"
                style={{ right: '3cqw', bottom: '3cqw', width: '24cqw', padding: '3.36cqw' }}
              >
                <Logo color="putih" alt="" className="w-full" />
              </div>
            </div>
            <p className="mx-auto mt-3 flex max-w-[480px] items-start gap-2 text-sm text-cokelat/80">
              <LuShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-leaf" />
              {stiker.privacy}
            </p>
          </div>

          {/* Panel kontrol */}
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h3 className="font-sub text-lg font-bold">{stiker.stepPhoto}</h3>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} tabIndex={-1} aria-hidden />
              <Button variant="dark" size="lg" className="w-fit" onClick={() => fileRef.current?.click()}>
                <LuImagePlus aria-hidden className="size-5" />
                {stiker.upload}
              </Button>
              <p className="text-sm font-bold text-cokelat/75">{stiker.defaultsLabel}</p>
              <div className="flex flex-wrap gap-2">
                {stiker.defaults.map((d) => {
                  const on = photo.kind === 'default' && photo.name === d.image
                  return (
                    <button
                      key={d.image}
                      type="button"
                      aria-pressed={on}
                      aria-label={d.label}
                      onClick={() => {
                        setPhoto({ kind: 'default', name: d.image })
                        setStatus('idle')
                      }}
                      className={cn(
                        'tap-clean size-16 overflow-hidden rounded-2xl transition active:scale-95',
                        on ? 'ring-[3px] ring-boom' : 'ring-2 ring-cokelat/15 hover:ring-cokelat/40',
                      )}
                    >
                      <Img name={d.image} alt="" sizes="64px" className="size-full object-cover" />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-sub text-lg font-bold">{stiker.stepSticker}</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {stiker.stickers.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => add(d.id)}
                    className="tap-clean flex min-h-16 items-center gap-3 rounded-2xl bg-putih p-2 pr-3 text-left text-[0.92rem] font-bold ring-2 ring-cokelat/10 transition hover:ring-boom active:scale-95"
                  >
                    {d.pill ? (
                      <>
                        <span aria-hidden className="flex min-h-12 items-center">
                          <StickerVisual def={d} preview />
                        </span>
                        <span className="sr-only">{d.label}</span>
                      </>
                    ) : (
                      <>
                        <span className="grid h-12 w-12 shrink-0 place-items-center">
                          <img src={d.src} alt="" className="max-h-12 w-auto" />
                        </span>
                        <span className="leading-tight">{d.label}</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
              <p className="text-sm text-cokelat/75">{stiker.rules}</p>
              <p aria-live="polite" className="min-h-5 text-sm font-bold text-boom">
                {notice}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-sub text-lg font-bold">{stiker.stepEdit}</h3>
              <p className="text-sm text-cokelat/80">{sel ? stiker.editHelp : stiker.noSelection}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="seed" disabled={!sel} onClick={() => nudge(sel.uid, { scale: 1.15 })}>
                  <LuPlus aria-hidden className="size-5" />
                  {stiker.bigger}
                </Button>
                <Button variant="seed" disabled={!sel} onClick={() => nudge(sel.uid, { scale: 1 / 1.15 })}>
                  <LuMinus aria-hidden className="size-5" />
                  {stiker.smaller}
                </Button>
                <Button variant="seed" disabled={!sel} onClick={() => nudge(sel.uid, { r: -15 })}>
                  <LuRotateCcw aria-hidden className="size-5" />
                  {stiker.rotateLeft}
                </Button>
                <Button variant="seed" disabled={!sel} onClick={() => nudge(sel.uid, { r: 15 })}>
                  <LuRotateCw aria-hidden className="size-5" />
                  {stiker.rotateRight}
                </Button>
                <Button variant="outline" disabled={!sel} onClick={() => remove(sel.uid)}>
                  <LuTrash2 aria-hidden className="size-5" />
                  {stiker.remove}
                </Button>
                <Button
                  variant="ghost"
                  disabled={!stickers.length}
                  onClick={() => {
                    setStickers([])
                    setSelected(null)
                  }}
                >
                  {stiker.clearAll}
                </Button>
              </div>
              <p className="hidden text-xs text-cokelat/70 sm:block">{stiker.keyboardHelp}</p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-sub text-lg font-bold">{stiker.stepSave}</h3>
              <Button size="lg" className="w-fit" disabled={status === 'busy'} onClick={download}>
                <LuDownload aria-hidden className="size-5" />
                {status === 'busy' ? stiker.downloading : stiker.download}
              </Button>
              <p aria-live="polite" className="min-h-5 text-sm font-bold">
                {status === 'ok' && stiker.downloaded}
                {status === 'fail' && stiker.downloadFail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
