import { Fragment, useCallback, useLayoutEffect, useRef } from 'react'
import { LuX, LuRefreshCw } from 'react-icons/lu'
import { Asterisk } from '@/components/brand/Asterisk'
import { stiker } from '@/content/site'
import { clamp } from '@/lib/utils'

export const MIN_S = 0.3
export const MAX_S = 4

const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

/** Isi visual stiker (dipakai juga di tombol "Tambah stiker"). */
export function StickerVisual({ def, preview = false }) {
  if (def.pill) {
    return (
      <span
        className="inline-flex items-center gap-[0.35em] rounded-full px-[0.9em] py-[0.45em] font-heading leading-none whitespace-nowrap"
        style={{ fontSize: preview ? '0.68rem' : `${def.pill.font}cqw`, background: def.pill.bg, color: def.pill.fg }}
      >
        {def.pill.words.map((w, i) => (
          <Fragment key={w}>
            {i > 0 && <Asterisk className="size-[0.7em] text-boom" />}
            <span>{w}</span>
          </Fragment>
        ))}
      </span>
    )
  }
  return <img src={def.src} alt="" draggable={false} className="pointer-events-none block h-auto w-full select-none" />
}

/**
 * Satu stiker di panggung. Selama digeser/diputar, posisi diubah langsung lewat style (tanpa render ulang React),
 * baru disimpan ke state saat jari/mouse dilepas.
 * Skala selalu positif: stiker (termasuk maskot) tidak pernah dicerminkan.
 */
export function StickerItem({ st, def, selected, stageRef, onSelect, onCommit, onRemove, onNudge }) {
  const elRef = useRef(null)
  const live = useRef({ ...st })
  const pointers = useRef(new Map())
  const gesture = useRef(null)

  const apply = useCallback(() => {
    const el = elRef.current
    if (!el) return
    const { x, y, s, r } = live.current
    // Panggung 4:5 dengan container-type inline-size: 100cqw = lebar, 125cqw = tinggi
    el.style.transform = `translate(calc(${x} * 100cqw), calc(${y} * 125cqw)) translate(-50%, -50%) rotate(${r}deg) scale(${s})`
    el.style.setProperty('--inv', String(1 / s))
  }, [])

  useLayoutEffect(() => {
    live.current = { ...st }
    apply()
  }, [st, apply])

  const begin = () => {
    const pts = [...pointers.current.values()]
    const rect = stageRef.current.getBoundingClientRect()
    const base = { ...live.current }
    if (pts.length === 1) gesture.current = { type: 'move', p0: pts[0], base, rect }
    else if (pts.length >= 2) {
      const [a, b] = pts
      gesture.current = { type: 'pinch', d0: Math.max(dist(a, b), 1), a0: ang(a, b), m0: mid(a, b), base, rect }
    }
  }

  const finish = (id) => {
    if (!pointers.current.has(id)) return
    pointers.current.delete(id)
    if (pointers.current.size === 0) {
      gesture.current = null
      onCommit(st.uid, { ...live.current })
    } else begin()
  }

  const onPointerDown = (e) => {
    e.stopPropagation()
    if (e.pointerType === 'mouse' && e.button !== 0) return
    onSelect(st.uid)
    elRef.current.setPointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size <= 2) begin()
  }

  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (!g) return
    const pts = [...pointers.current.values()]
    const L = live.current
    if (g.type === 'move') {
      L.x = clamp(g.base.x + (pts[0].x - g.p0.x) / g.rect.width, 0, 1)
      L.y = clamp(g.base.y + (pts[0].y - g.p0.y) / g.rect.height, 0, 1)
    } else if (g.type === 'pinch' && pts.length >= 2) {
      const [a, b] = pts
      const m = mid(a, b)
      L.s = clamp((g.base.s * dist(a, b)) / g.d0, MIN_S, MAX_S)
      L.r = g.base.r + ((ang(a, b) - g.a0) * 180) / Math.PI
      L.x = clamp(g.base.x + (m.x - g.m0.x) / g.rect.width, 0, 1)
      L.y = clamp(g.base.y + (m.y - g.m0.y) / g.rect.height, 0, 1)
    }
    apply()
  }

  // Pegangan pojok: putar + ubah ukuran terhadap titik tengah stiker
  const onHandleDown = (e) => {
    e.stopPropagation()
    onSelect(st.uid)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const rect = stageRef.current.getBoundingClientRect()
    const c = { x: rect.left + live.current.x * rect.width, y: rect.top + live.current.y * rect.height }
    const p = { x: e.clientX, y: e.clientY }
    gesture.current = { type: 'handle', c, d0: Math.max(dist(c, p), 1), a0: ang(c, p), base: { ...live.current } }
  }
  const onHandleMove = (e) => {
    const g = gesture.current
    if (!g || g.type !== 'handle') return
    e.stopPropagation()
    const p = { x: e.clientX, y: e.clientY }
    live.current.s = clamp((g.base.s * dist(g.c, p)) / g.d0, MIN_S, MAX_S)
    live.current.r = g.base.r + ((ang(g.c, p) - g.a0) * 180) / Math.PI
    apply()
  }
  const onHandleUp = (e) => {
    const g = gesture.current
    if (!g || g.type !== 'handle') return
    e.stopPropagation()
    gesture.current = null
    onCommit(st.uid, { ...live.current })
  }

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 0.05 : 0.01
    const k = e.key
    if (k === 'Delete' || k === 'Backspace') return e.preventDefault(), onRemove(st.uid)
    const map = {
      ArrowLeft: { x: -step },
      ArrowRight: { x: step },
      ArrowUp: { y: -step },
      ArrowDown: { y: step },
      '+': { scale: 1.1 },
      '=': { scale: 1.1 },
      '-': { scale: 1 / 1.1 },
      q: { r: -10 },
      Q: { r: -10 },
      e: { r: 10 },
      E: { r: 10 },
    }
    if (!map[k]) return
    e.preventDefault()
    onNudge(st.uid, map[k])
  }

  return (
    <div
      ref={elRef}
      role="button"
      tabIndex={0}
      aria-roledescription="stiker"
      aria-label={`${def.label}. ${stiker.keyboardHelp}`}
      aria-pressed={selected}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e.pointerId)}
      onPointerCancel={(e) => finish(e.pointerId)}
      onFocus={() => onSelect(st.uid)}
      onKeyDown={onKeyDown}
      className="absolute top-0 left-0 cursor-grab touch-none select-none active:cursor-grabbing"
      style={{
        width: def.pill ? undefined : `${def.w * 100}cqw`,
        outline: selected ? 'calc(2px * var(--inv, 1)) dashed #F8F4EA' : 'none',
        outlineOffset: 'calc(4px * var(--inv, 1))',
        boxShadow: selected ? '0 0 0 calc(4px * var(--inv, 1)) rgba(61,31,18,0.35)' : 'none',
        borderRadius: 'calc(8px * var(--inv, 1))',
      }}
    >
      <StickerVisual def={def} />
      {selected && (
        <>
          <button
            type="button"
            aria-label={`${stiker.remove}: ${def.label}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onRemove(st.uid)}
            className="absolute top-0 right-0 grid size-11 place-items-center"
            style={{ transform: 'translate(50%, -50%) scale(var(--inv, 1))' }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-cokelat text-kertas shadow-md">
              <LuX aria-hidden className="size-4" />
            </span>
          </button>
          <span
            aria-hidden
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            onPointerCancel={onHandleUp}
            className="absolute right-0 bottom-0 grid size-11 cursor-nwse-resize touch-none place-items-center"
            style={{ transform: 'translate(50%, 50%) scale(var(--inv, 1))' }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-boom text-putih shadow-md ring-2 ring-kertas">
              <LuRefreshCw className="size-4" />
            </span>
          </span>
        </>
      )}
    </div>
  )
}
