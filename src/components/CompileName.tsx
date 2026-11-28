import { useEffect, useMemo, useRef, useState } from 'react'
import { randomGlyph } from '../hooks/useScramble'
import { prefersReducedMotion } from '../hooks/useMotion'
import styles from './CompileName.module.css'

interface Word {
  text: string
  className?: string
}

interface Props {
  words: Word[]
  label: string
  className?: string
  /** ms before the first glyph appears */
  delay?: number
  /** Skip the reveal and render the finished name (keeps the weight wave). */
  instant?: boolean
}

// Paced to take ~2.8s: long enough for the glyphs to read as terminal output
// before each letter resolves.
const APPEAR_STAGGER = 55 // ms between glyphs appearing
const LOCK_STAGGER = 115 // ms between letters locking into the serif
const MIN_HOLD = 520
const HOLD_JITTER = 320
const GLYPH_SWAP = 75 // ms between glyph changes
const MIN_WEIGHT = 300
const MAX_WEIGHT = 650
const WAVE_RADIUS = 140 // px of cursor influence

/**
 * "Compile" reveal: the name prints as monospace terminal glyphs, then each
 * letter locks left-to-right into the display serif. Afterwards a variable-font
 * weight wave follows the cursor (or sweeps once on tap for touch screens).
 */
export default function CompileName({ words, label, className, delay = 350, instant = false }: Props) {
  // Keyed on the text, not the array identity: parent re-renders (e.g. a theme
  // switch) must not replay the reveal.
  const textKey = words.map((w) => w.text).join('|')
  const letters = useMemo(
    () =>
      words.flatMap((w, wi) =>
        [...w.text].map((char, ci) => ({ char, word: wi, key: `${wi}-${ci}` })),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [textKey],
  )

  // Per-letter lock times, fixed once so re-renders don't reshuffle them.
  const lockAt = useMemo(
    () => letters.map((_, i) => delay + i * LOCK_STAGGER + MIN_HOLD + Math.random() * HOLD_JITTER),
    [letters, delay],
  )

  const reduced = useRef(prefersReducedMotion()).current
  const skipReveal = reduced || instant
  const [elapsed, setElapsed] = useState(skipReveal ? Infinity : 0)
  const [glyphs, setGlyphs] = useState(() => letters.map(randomGlyph))
  const [waving, setWaving] = useState(false)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const done = elapsed >= Math.max(...lockAt)

  useEffect(() => {
    if (skipReveal) return
    let raf = 0
    let lastSwap = 0
    const start = performance.now()
    const end = Math.max(...lockAt)
    const tick = (now: number) => {
      const t = now - start
      if (now - lastSwap > GLYPH_SWAP) {
        setGlyphs(letters.map(randomGlyph))
        lastSwap = now
      }
      setElapsed(t)
      if (t < end) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [skipReveal, letters, lockAt])

  // ── Weight wave (fine pointers only) ──
  const onPointerMove = (e: React.PointerEvent) => {
    if (!done || reduced || e.pointerType !== 'mouse') return
    for (const el of letterRefs.current) {
      if (!el) continue
      const r = el.getBoundingClientRect()
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
      const k = Math.max(0, 1 - d / WAVE_RADIUS)
      el.style.fontWeight = String(Math.round(MIN_WEIGHT + (MAX_WEIGHT - MIN_WEIGHT) * k * k))
    }
  }

  const onPointerLeave = () => {
    for (const el of letterRefs.current) if (el) el.style.fontWeight = ''
  }

  // Touch: one sweep across the name per tap.
  const onPointerUp = (e: React.PointerEvent) => {
    if (!done || reduced || e.pointerType === 'mouse' || waving) return
    setWaving(true)
    window.setTimeout(() => setWaving(false), letters.length * 45 + 700)
  }

  let index = -1
  return (
    <h1
      className={`${styles.name} ${waving ? styles.waving : ''} ${instant ? styles.instant : ''} ${className ?? ''}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerUp={onPointerUp}
    >
      <span className="sr-only">{label}</span>
      {words.map((w, wi) => (
        <span key={wi} className={`${styles.word} ${w.className ?? ''}`} aria-hidden="true">
          {[...w.text].map(() => {
            index += 1
            const i = index
            const appeared = elapsed >= delay + i * APPEAR_STAGGER
            const locked = elapsed >= lockAt[i]
            return (
              <span
                key={letters[i].key}
                className={`${styles.letter} ${locked ? styles.locked : ''}`}
                style={{ '--i': i } as React.CSSProperties}
              >
                <span
                  ref={(el) => {
                    letterRefs.current[i] = el
                  }}
                  className={styles.serif}
                >
                  {letters[i].char}
                </span>
                {!locked && appeared && <span className={styles.glyph}>{glyphs[i]}</span>}
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}
