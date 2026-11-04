import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FaWhatsapp } from 'react-icons/fa'
import { LuArrowLeft, LuCheck, LuCopy, LuRotateCcw } from 'react-icons/lu'
import { Img } from '@/components/brand/Img'
import { SectionHeading } from '@/components/brand/SectionHeading'
import { Button, ButtonLink } from '@/components/ui/button'
import { detail, productById, quiz, rak } from '@/content/site'
import { copyText } from '@/lib/clipboard'
import { waProductLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { useProductDialog } from '@/features/shelf/ProductDialog'

/** Hitung hasil: seri dengan nilai tertinggi; preferensi level menentukan Level 2 atau 4. */
export function computeResult(answers) {
  const score = {}
  let levelPref = 0
  answers.forEach((a) => {
    Object.entries(a.score).forEach(([k, v]) => {
      if (k === 'level') levelPref += v
      else score[k] = (score[k] || 0) + v
    })
  })
  const order = Object.keys(quiz.results)
  let best = order[0]
  for (const k of order) if ((score[k] || 0) > (score[best] || 0)) best = k
  const want = levelPref > 0 ? 4 : 2
  const product = productById[`${best}-${want}`] ?? productById[`${best}-2`] ?? productById[best]
  return { series: best, product, ...quiz.results[best] }
}

/**
 * INTERAKSI 9 · Kuis "Kamu Boombers tipe apa?"
 * 4 pertanyaan dengan transisi geser, hasil berupa kartu produk, tombol salin hasil (dengan cadangan), dan ulangi.
 */
export function KuisBoombers() {
  const reduced = useReducedMotion()
  const { openProduct } = useProductDialog()
  const [answers, setAnswers] = useState([])
  const [dir, setDir] = useState(1)
  const [copyState, setCopyState] = useState('idle')
  const headingRef = useRef(null)
  const firstRender = useRef(true)

  const total = quiz.questions.length
  const index = answers.length
  const done = index >= total
  const result = done ? computeResult(answers) : null
  const q = quiz.questions[index]

  // Pindahkan fokus ke pertanyaan/hasil baru (untuk keyboard & pembaca layar)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const t = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), reduced ? 0 : 280)
    return () => clearTimeout(t)
  }, [index, reduced])

  const answer = (a) => {
    setDir(1)
    setAnswers((prev) => [...prev, a])
  }
  const back = () => {
    setDir(-1)
    setAnswers((prev) => prev.slice(0, -1))
  }
  const restart = () => {
    setDir(-1)
    setCopyState('idle')
    setAnswers([])
  }
  const copy = async () => {
    const ok = await copyText(quiz.shareText(result.title, [result.product.name, result.product.levelText].filter(Boolean).join(' ')))
    setCopyState(ok ? 'ok' : 'fail')
  }

  const slide = {
    initial: (d) => ({ opacity: 0, x: reduced ? 0 : d * 60 }),
    animate: { opacity: 1, x: 0 },
    exit: (d) => ({ opacity: 0, x: reduced ? 0 : d * -60 }),
  }

  return (
    <section id="kuis" aria-labelledby="kuis-title" className="relative overflow-hidden bg-seed py-20 text-cokelat sm:py-28">
      <div className="mx-auto flex max-w-4xl flex-col gap-10 px-5 sm:px-8">
        <SectionHeading id="kuis-title" title={quiz.title} intro={quiz.intro} align="center" className="mx-auto" />

        <div className="relative overflow-hidden rounded-[2rem] bg-kertas p-5 shadow-[0_30px_60px_-36px_rgba(61,31,18,0.7)] sm:p-10">
          {/* Progres */}
          <div className="mb-6 flex items-center gap-3">
            <div className="flex flex-1 gap-1.5" aria-hidden>
              {quiz.questions.map((_, i) => (
                <span key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-cokelat/10">
                  <motion.span
                    className="block h-full origin-left rounded-full bg-boom"
                    initial={false}
                    animate={{ scaleX: i < index ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.35 }}
                  />
                </span>
              ))}
            </div>
            <p className="text-sm font-bold whitespace-nowrap">{done ? quiz.resultEyebrow : quiz.progress(index + 1, total)}</p>
          </div>

          <AnimatePresence mode="wait" custom={dir} initial={false}>
            {!done ? (
              <motion.div
                key={q.id}
                custom={dir}
                variants={slide}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
              >
                <h3 ref={headingRef} tabIndex={-1} className="font-heading text-[clamp(2rem,5vw,3.4rem)] leading-[0.95] outline-none">
                  {q.question}
                </h3>
                <div className={cn('mt-6 grid gap-3', q.answers.length > 4 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
                  {q.answers.map((a) => (
                    <button
                      key={a.label}
                      type="button"
                      onClick={() => answer(a)}
                      className="tap-clean min-h-16 rounded-2xl bg-putih px-5 py-4 text-left text-lg font-bold ring-2 ring-cokelat/10 transition-[background-color,box-shadow,transform] hover:bg-seed/50 hover:ring-boom active:scale-[0.97]"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                {index > 0 && (
                  <Button variant="ghost" className="mt-5 -ml-2" onClick={back}>
                    <LuArrowLeft aria-hidden className="size-5" />
                    {quiz.back}
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="hasil"
                custom={dir}
                variants={slide}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: reduced ? 0 : 0.3, ease: 'easeOut' }}
                className="grid items-center gap-8 md:grid-cols-[minmax(200px,280px)_1fr]"
              >
                <motion.div
                  className="mx-auto w-full max-w-[280px] overflow-hidden rounded-[1.6rem] bg-boom"
                  initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
                >
                  <Img name={result.product.image} alt={result.product.name} sizes="280px" className="aspect-[3/4] w-full object-cover" />
                </motion.div>
                <div className="flex flex-col gap-4">
                  <h3 ref={headingRef} tabIndex={-1} className="font-heading text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.92] text-boom outline-none">
                    {result.title}
                  </h3>
                  <p className="text-lg leading-relaxed">{result.text}</p>
                  <p className="rounded-2xl bg-seed/60 p-4">
                    <span className="block text-sm font-bold opacity-75">{quiz.recommend}</span>
                    <span className="text-lg font-bold">
                      {result.product.name}
                      {result.product.levelText ? `, ${result.product.levelText}` : ''}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <ButtonLink href={waProductLink(result.product)} target="_blank" rel="noopener noreferrer">
                      <FaWhatsapp aria-hidden className="size-5" />
                      {detail.cta}
                    </ButtonLink>
                    <Button variant="dark" onClick={() => openProduct(result.product.id)}>
                      {rak.seeDetail}
                    </Button>
                    <Button variant="seed" onClick={copy}>
                      {copyState === 'ok' ? <LuCheck aria-hidden className="size-5" /> : <LuCopy aria-hidden className="size-5" />}
                      {copyState === 'ok' ? quiz.copied : quiz.copy}
                    </Button>
                    <Button variant="outline" onClick={restart}>
                      <LuRotateCcw aria-hidden className="size-5" />
                      {quiz.restart}
                    </Button>
                  </div>
                  <p aria-live="polite" className="min-h-5 text-sm font-bold">
                    {copyState === 'ok' && quiz.copied}
                    {copyState === 'fail' && quiz.copyFail}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
