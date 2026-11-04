/**
 * Gambar ulang hasil Studio Stiker ke <canvas> lalu jadikan PNG.
 * Semua terjadi di perangkat pengguna. Tidak ada yang diunggah ke server.
 */

const cache = new Map()

export function loadImage(src) {
  if (cache.has(src)) return cache.get(src)
  const p = new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => {
      cache.delete(src)
      reject(new Error(`Gagal memuat ${src}`))
    }
    img.src = src
  })
  cache.set(src, p)
  return p
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawCover(ctx, img, W, H) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const k = Math.max(W / iw, H / ih)
  const w = iw * k
  const h = ih * k
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
}

function drawStar(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  for (const deg of [0, 45, 90, 135]) {
    ctx.save()
    ctx.rotate((deg * Math.PI) / 180)
    roundRect(ctx, -size / 12, -size / 2, size / 6, size, size / 12)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

/** Ukuran pill harus sama dengan versi DOM: padding 0.9em/0.45em, jarak 0.35em, bintang 0.7em. */
function drawPill(ctx, pill, W) {
  const fs = (pill.font / 100) * W
  ctx.font = `${fs}px "Anak Cakep", sans-serif`
  const padX = 0.9 * fs
  const padY = 0.45 * fs
  const gap = 0.35 * fs
  const star = 0.7 * fs
  const widths = pill.words.map((w) => ctx.measureText(w).width)
  const inner = widths.reduce((a, b) => a + b, 0) + (pill.words.length - 1) * (star + gap * 2)
  const w = inner + padX * 2
  const h = fs + padY * 2
  ctx.fillStyle = pill.bg
  roundRect(ctx, -w / 2, -h / 2, w, h, h / 2)
  ctx.fill()
  ctx.textBaseline = 'middle'
  let x = -w / 2 + padX
  pill.words.forEach((word, i) => {
    if (i > 0) {
      x += gap
      drawStar(ctx, x + star / 2, 0, star, '#E43222')
      x += star + gap
    }
    ctx.fillStyle = pill.fg
    ctx.fillText(word, x, fs * 0.05)
    x += widths[i]
  })
}

export async function renderStickerPng({ photoSrc, stickers, defs, width = 1080 }) {
  const W = width
  const H = Math.round(W * 1.25) // 4:5, sama dengan panggung
  try {
    await document.fonts?.load(`${Math.round(W * 0.05)}px "Anak Cakep"`)
  } catch {
    // font cadangan dipakai bila gagal
  }
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#F8F4EA'
  ctx.fillRect(0, 0, W, H)

  const photo = await loadImage(photoSrc)
  drawCover(ctx, photo, W, H)

  for (const st of stickers) {
    const def = defs[st.id]
    if (!def) continue
    ctx.save()
    ctx.translate(st.x * W, st.y * H)
    ctx.rotate((st.r * Math.PI) / 180)
    ctx.scale(st.s, st.s) // skala selalu positif: maskot tidak pernah dicerminkan
    if (def.pill) {
      drawPill(ctx, def.pill, W)
    } else {
      const img = await loadImage(def.raster)
      const w = def.w * W
      const h = w / def.ratio
      ctx.drawImage(img, -w / 2, -h / 2, w, h)
    }
    ctx.restore()
  }

  // Watermark logo master (putih di atas blok Boom Red), selalu tegak di pojok kanan bawah
  const logo = await loadImage('/brand/raster/logo-putih.png')
  const bw = W * 0.24
  const pad = bw * 0.14
  const lw = bw - pad * 2
  const lh = lw * (logo.naturalHeight / logo.naturalWidth)
  const bh = lh + pad * 2
  const m = W * 0.03
  ctx.fillStyle = '#E43222'
  roundRect(ctx, W - bw - m, H - bh - m, bw, bh, W * 0.025)
  ctx.fill()
  ctx.drawImage(logo, W - bw - m + pad, H - bh - m + pad, lw, lh)

  return new Promise((resolve, reject) => {
    if (canvas.toBlob) {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob gagal'))), 'image/png')
    } else {
      fetch(canvas.toDataURL('image/png'))
        .then((r) => r.blob())
        .then(resolve, reject)
    }
  })
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
