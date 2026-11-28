import { Fragment, useEffect, useState } from 'react'
import { useInView, prefersReducedMotion } from '../hooks/useMotion'

// A metric plus any punctuation glued to it, e.g. "(200+" — kept on one line.
const TOKEN = /(\S*\d[\d,]*\+\S*)/
const PARTS = /^(\S*?)(\d[\d,]*\+)(\S*)$/

/** Counts a metric like "4,000+" up from zero the first time it's seen. */
function CountUp({ value }: { value: string }) {
  const target = Number(value.replace(/[^\d]/g, ''))
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.8 })
  const [n, setN] = useState(prefersReducedMotion() ? target : 0)

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    let raf = 0
    const start = performance.now()
    const duration = 1100
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, target])

  return (
    <span ref={ref} className="metric">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="scramble">
        <span className="scramble-size">{value}</span>
        <span>{n.toLocaleString('en-US')}+</span>
      </span>
    </span>
  )
}

/** Renders copy with any "N+" metrics emphasised and counting up. */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        const m = PARTS.exec(part)
        if (!m) return <Fragment key={i}>{part}</Fragment>
        return (
          <span key={i} style={{ whiteSpace: 'nowrap' }}>
            {m[1]}
            <CountUp value={m[2]} />
            {m[3]}
          </span>
        )
      })}
    </>
  )
}
