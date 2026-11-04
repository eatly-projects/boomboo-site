/**
 * Mesin partikel kecil untuk satu <canvas>.
 * - Kolam partikel tetap (maks 120), partikel lama dipakai ulang bila penuh.
 * - requestAnimationFrame hanya berjalan selama ada partikel yang bergerak / memudar.
 * - Area logo (getExclusions) di-clip: partikel tidak pernah menyentuh logo.
 * Dipakai oleh: Hero (ledakan), Chili Oil (taburan yang mengendap), easter egg BOOM.
 */

const TAU = Math.PI * 2
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[(Math.random() * list.length) | 0]

// ---------------------------------------------------------------- sprite
const spriteCache = new Map()

/** Muat ikon (SVG/PNG) jadi sprite canvas kecil. tint = ganti warna siluet (mis. cabai Kertas di atas Boom Red). */
export function loadSprite(src, { height = 64, tint } = {}) {
  const key = `${src}|${height}|${tint ?? ''}`
  if (spriteCache.has(key)) return spriteCache.get(key)
  const promise = new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1
      const h = height
      const w = Math.max(1, Math.round(h * ratio))
      const c = document.createElement('canvas')
      c.width = w * 2
      c.height = h * 2
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0, c.width, c.height)
      if (tint) {
        ctx.globalCompositeOperation = 'source-in'
        ctx.fillStyle = tint
        ctx.fillRect(0, 0, c.width, c.height)
      }
      resolve({ canvas: c, ratio })
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
  spriteCache.set(key, promise)
  return promise
}

export async function loadSprites(list) {
  const out = await Promise.all(list.map((s) => loadSprite(s.src, s)))
  return out.filter(Boolean)
}

// ---------------------------------------------------------------- sistem
export function createParticleSystem(canvas, options = {}) {
  const ctx = canvas.getContext('2d')
  const max = Math.min(options.max ?? 120, 120)
  const gravity = options.gravity ?? 1500
  const getExclusions = options.getExclusions ?? null

  const pool = Array.from({ length: max }, () => ({ alive: false, born: 0 }))
  let raf = 0
  let last = 0
  let w = 0
  let h = 0
  let dpr = 1
  let serial = 0
  let destroyed = false

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const oldH = h
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = rect.width
    h = rect.height
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    // partikel yang sudah mengendap ikut pindah ke dasar baru
    if (oldH && oldH !== h) {
      for (const p of pool) if (p.alive && p.floorOff != null && p.settled) p.y = h - p.floorOff
    }
    draw()
  }

  function acquire() {
    let oldest = null
    for (const p of pool) {
      if (!p.alive) return p
      if (!oldest || p.born < oldest.born) oldest = p
    }
    return oldest
  }

  function reset(p, x, y) {
    p.alive = true
    p.born = ++serial
    p.x = x
    p.y = y
    p.vx = 0
    p.vy = 0
    p.rot = rand(0, TAU)
    p.vr = 0
    p.size = 20
    p.age = 0
    p.life = 1.5
    p.g = 1
    p.drag = 0.5
    p.settled = false
    p.floorOff = null
    p.sprite = null
    p.shape = null
    return p
  }

  /** Ledakan dari satu titik. power 1 = normal, makin besar makin jauh. */
  function burst(x, y, { count = 24, power = 1, sprites = [], size = [18, 34], life = [1.1, 1.9], spread = TAU, angle = -Math.PI / 2 } = {}) {
    if (!sprites.length) return
    for (let i = 0; i < count; i++) {
      const p = reset(acquire(), x, y)
      const a = angle + (Math.random() - 0.5) * spread
      const speed = rand(320, 860) * power
      p.vx = Math.cos(a) * speed
      p.vy = Math.sin(a) * speed - rand(80, 260) * power
      p.vr = rand(-9, 9)
      p.size = rand(size[0], size[1]) * (0.85 + power * 0.15)
      p.life = rand(life[0], life[1])
      p.drag = rand(0.6, 1.2)
      p.sprite = pick(sprites)
    }
    start()
  }

  /** Taburan yang jatuh pelan lalu mengendap di dasar canvas (Chili Oil). */
  function sprinkle(x, y, { count = 18, palette = [] } = {}) {
    for (let i = 0; i < count; i++) {
      const p = reset(acquire(), x + rand(-14, 14), y + rand(-8, 8))
      const kind = pick(palette)
      p.vx = rand(-160, 160)
      p.vy = rand(-260, -60)
      p.vr = rand(-6, 6)
      p.g = rand(0.55, 0.8)
      p.drag = rand(1.4, 2.4)
      p.life = Infinity
      p.floorOff = rand(4, 22)
      p.shape = kind.type
      p.color = kind.color
      if (kind.type === 'flake') {
        p.size = rand(5, 11)
        // serpihan cabai: segi empat tidak beraturan
        p.points = [
          [-1, -0.6 + rand(-0.2, 0.2)],
          [0.9 + rand(-0.2, 0.2), -0.8],
          [1, 0.5 + rand(-0.2, 0.2)],
          [-0.7, 0.8],
        ]
      } else {
        p.size = rand(3.2, 4.6) // biji wijen
      }
    }
    start()
  }

  function step(dt) {
    let active = 0
    for (const p of pool) {
      if (!p.alive) continue
      if (!p.settled) {
        p.vy += gravity * p.g * dt
        const d = Math.exp(-p.drag * dt)
        p.vx *= d
        p.vy *= d
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        if (p.floorOff != null) {
          const floorY = h - p.floorOff
          if (p.y >= floorY) {
            p.y = floorY
            p.settled = true
            p.vx = 0
            p.vy = 0
          }
        }
        if (!p.settled) active++
      }
      p.age += dt
      if (p.age >= p.life || p.y - p.size > h + 80 || p.x < -160 || p.x > w + 160) {
        p.alive = false
        continue
      }
      if (p.life !== Infinity || p.age < 0.15) active++
    }
    return active
  }

  function drawShape(p) {
    ctx.fillStyle = p.color
    if (p.shape === 'flake') {
      const s = p.size
      ctx.beginPath()
      ctx.moveTo(p.points[0][0] * s, p.points[0][1] * s)
      for (let i = 1; i < p.points.length; i++) ctx.lineTo(p.points[i][0] * s, p.points[i][1] * s)
      ctx.closePath()
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU)
      ctx.fill()
    }
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const ex = getExclusions ? getExclusions() : null
    ctx.save()
    if (ex && ex.length) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      for (const r of ex) ctx.rect(r.x, r.y, r.w, r.h)
      ctx.clip('evenodd')
    }
    for (const p of pool) {
      if (!p.alive) continue
      let alpha = 1
      if (p.life !== Infinity) {
        const t = p.age / p.life
        alpha = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1
      }
      const pop = p.age < 0.1 ? 0.4 + (p.age / 0.1) * 0.6 : 1
      const cos = Math.cos(p.rot) * dpr * pop
      const sin = Math.sin(p.rot) * dpr * pop
      ctx.globalAlpha = alpha
      ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr)
      if (p.sprite) {
        const sh = p.size
        const sw = sh * p.sprite.ratio
        ctx.drawImage(p.sprite.canvas, -sw / 2, -sh / 2, sw, sh)
      } else {
        drawShape(p)
      }
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }

  function frame(t) {
    if (destroyed) return
    const dt = Math.min(0.033, Math.max(0, (t - last) / 1000))
    last = t
    const active = step(dt)
    draw()
    raf = active > 0 ? requestAnimationFrame(frame) : 0
  }

  function start() {
    if (raf || destroyed) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function clear() {
    for (const p of pool) p.alive = false
    draw()
  }

  function destroy() {
    destroyed = true
    cancelAnimationFrame(raf)
    raf = 0
  }

  resize()
  return { burst, sprinkle, resize, clear, destroy, draw }
}

/** Ubah elemen [data-logo] jadi kotak terlarang (koordinat relatif canvas) + area aman 14% lebar logo. */
export function logoExclusions(canvas, root = document) {
  const c = canvas.getBoundingClientRect()
  const out = []
  root.querySelectorAll('[data-logo]').forEach((el) => {
    const r = el.getBoundingClientRect()
    if (!r.width) return
    if (r.bottom < c.top || r.top > c.bottom || r.right < c.left || r.left > c.right) return
    const m = r.width * 0.14
    out.push({ x: r.left - c.left - m, y: r.top - c.top - m, w: r.width + m * 2, h: r.height + m * 2 })
  })
  return out
}
