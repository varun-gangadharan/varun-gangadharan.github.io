import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useInView, prefersReducedMotion } from '../../hooks/useMotion'
import styles from './Running.module.css'

/**
 * Race-clock digits: each numeral is a 0–9 strip that rolls into place, with
 * the strips staggered left to right like an odometer settling.
 */
export function RollingNumber({ value }: { value: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.6 })
  const still = prefersReducedMotion()
  let digitIndex = 0

  return (
    <span ref={ref} className={styles.roll}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className={styles.rollInner}>
        {[...value].map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i}>{ch}</span>
          const d = Number(ch)
          const k = digitIndex++
          return (
            <span key={i} className={styles.rollDigit}>
              <span
                className={styles.rollStrip}
                style={{
                  transform: `translateY(${inView || still ? -d * 10 : 0}%)`,
                  transitionDelay: `${k * 70}ms`,
                }}
              >
                {'0123456789'.split('').map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}

/** What I'm probably doing right now, by the clock in DC. */
function guessStatus(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const hour = Number(get('hour'))
  const weekend = get('weekday') === 'Sat' || get('weekday') === 'Sun'
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
  }).format(now)

  let doing = 'probably tired'
  if (hour < 5) doing = 'probably asleep'
  else if (hour < 9) doing = weekend ? 'probably on a long run' : 'probably out on a run'
  else if (hour < 17) doing = weekend ? 'probably eating everything' : 'probably at work, legs still sore'
  else if (hour < 20) doing = 'probably on a run'
  else if (hour < 23) doing = 'probably foam rolling'
  else doing = 'probably asleep'

  return { clock, doing }
}

export function StatusLine() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  const { clock, doing } = guessStatus(now)

  return (
    <p className={styles.status}>
      <span className={styles.statusDot} aria-hidden="true" />
      <span className={styles.statusClock}>{clock} in DC</span>
      <span className={styles.statusDoing}>{doing}.</span>
    </p>
  )
}

const RACE_MI = 26.2

/**
 * Header readout that turns scroll depth into marathon miles, with a thin
 * course line filling underneath. Hits "Finish" at the bottom of the pane.
 */
export function ScrollOdometer({ scroller }: { scroller: RefObject<HTMLElement> }) {
  const [p, setP] = useState(0)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = el.scrollHeight - el.clientHeight
      setP(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
    }
  }, [scroller])

  const done = p > 0.995
  return (
    <>
      <span className={styles.odo} aria-hidden="true">
        {done ? (
          'Finish'
        ) : (
          <>
            <span className={styles.odoNum}>{(p * RACE_MI).toFixed(1)}</span> / {RACE_MI} mi
          </>
        )}
      </span>
      <span className={styles.course} style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
    </>
  )
}

const MARATHON_PACE_SEC = 7 * 60 + 53

/** Checkered finish line that reports how long the visitor spent here. */
export function FinishLine() {
  const opened = useRef(performance.now())
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.8 })
  const [secs, setSecs] = useState<number | null>(null)

  useEffect(() => {
    if (inView && secs === null) setSecs(Math.round((performance.now() - opened.current) / 1000))
  }, [inView, secs])

  const clock = secs === null ? '' : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const miles = secs === null ? '' : (secs / MARATHON_PACE_SEC).toFixed(2)

  return (
    <div ref={ref} className={`${styles.finish} ${inView ? styles.finishIn : ''}`}>
      <span className={styles.checker} aria-hidden="true" />
      <p className={styles.finishText}>
        <strong>Finish.</strong>{' '}
        {secs !== null && (
          <>
            You spent {clock} here. At marathon pace I&rsquo;d have covered {miles} mi in that time.
          </>
        )}
      </p>
    </div>
  )
}

/**
 * Hero "route reel": every GPS race route stacked faintly, with one at a time
 * drawing itself in bold and its name/time captioned underneath.
 */
export function RouteReel({ items }: { items: { id: string; d: string; name: string; time: string; year: string }[] }) {
  const [i, setI] = useState(0)
  const still = prefersReducedMotion()

  useEffect(() => {
    if (still || items.length < 2) return
    const id = window.setInterval(() => setI((n) => (n + 1) % items.length), 3800)
    return () => window.clearInterval(id)
  }, [items.length, still])

  const cur = items[i]
  return (
    <figure className={styles.reel} aria-hidden="true">
      <svg viewBox="-4 -4 108 108" className={styles.reelSvg}>
        {items.map((r) => (
          <path key={r.id} d={r.d} className={styles.reelGhost} />
        ))}
        <path key={cur.id} d={cur.d} pathLength={1} className={styles.reelLive} />
      </svg>
      <figcaption key={cur.id} className={styles.reelCaption}>
        <span>{cur.name}</span>
        <span>
          {cur.time} · {cur.year}
        </span>
      </figcaption>
    </figure>
  )
}
