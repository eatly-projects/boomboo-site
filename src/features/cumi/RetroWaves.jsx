import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

/** Path gelombang sinus halus selebar 2400 unit. */
function wavePath(amp, period, base, height = 120) {
  let d = `M0 ${base} Q${period / 4} ${base - amp} ${period / 2} ${base}`
  for (let x = period; x <= 2400; x += period / 2) d += ` T${x} ${base}`
  return `${d} L2400 ${height} L0 ${height} Z`
}

// Gelombang retro seri Cumi (brand board hal. 19): merah, kuning, krem, laut dalam.
const LAYERS = [
  { color: '#E43222', amp: 14, period: 300, base: 26, from: '0%', to: '-22%', top: 0 },
  { color: '#F4B53F', amp: 12, period: 240, base: 30, from: '-18%', to: '0%', top: 26 },
  { color: '#F7EBD5', amp: 14, period: 320, base: 30, from: '-6%', to: '-28%', top: 50 },
  { color: '#1D1E45', amp: 16, period: 280, base: 34, from: '-20%', to: '-2%', top: 76 },
]

/**
 * INTERAKSI 5b · Gelombang retro paralaks
 * Tiap lapis bergeser horizontal dengan kecepatan & arah berbeda saat halaman digulir (hanya transform).
 */
export function RetroWaves({ targetRef, className }) {
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: targetRef, offset: ['start end', 'end start'] })
  return (
    <div aria-hidden className={className}>
      <div className="relative h-[180px] overflow-hidden sm:h-[200px]">
        {LAYERS.map((l, i) => (
          <WaveLayer key={i} layer={l} progress={scrollYProgress} reduced={reduced} />
        ))}
      </div>
    </div>
  )
}

function WaveLayer({ layer, progress, reduced }) {
  const x = useTransform(progress, [0, 1], [layer.from, layer.to])
  return (
    <motion.svg
      viewBox="0 0 2400 120"
      preserveAspectRatio="none"
      className="absolute left-0 h-[120px] w-[200%] sm:w-[160%]"
      style={{ top: layer.top, x: reduced ? layer.from : x }}
    >
      <path d={wavePath(layer.amp, layer.period, layer.base)} fill={layer.color} />
    </motion.svg>
  )
}
