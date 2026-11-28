import { useCallback, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './useMotion'

export const GLYPHS = '▓▒░/\\<>_-=+*#01'

const STATIC = /[\s/·—]/

export function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
}

interface Options {
  /** ms between each character starting to lock */
  stagger?: number
  /** ms each character spends scrambling before it locks */
  hold?: number
}

/**
 * Terminal-style decode: characters lock left-to-right, each cycling through
 * glyphs first. Spaces, slashes and dashes never scramble so word shapes stay
 * readable mid-animation. Returns the current display string and a `play`
 * function that (re)starts the effect, optionally toward new text.
 */
export function useScramble(text: string, { stagger = 28, hold = 260 }: Options = {}) {
  const [display, setDisplay] = useState(text)
  const frame = useRef(0)

  const play = useCallback(
    (target: string = text) => {
      cancelAnimationFrame(frame.current)
      if (prefersReducedMotion()) {
        setDisplay(target)
        return
      }

      const chars = [...target]
      const start = performance.now()
      let lastSwap = 0
      let glyphs = chars.map(randomGlyph)

      const tick = (now: number) => {
        const t = now - start
        // Swap glyphs at ~20fps; faster reads as noise rather than decoding.
        if (now - lastSwap > 50) {
          glyphs = chars.map(randomGlyph)
          lastSwap = now
        }
        let done = true
        const out = chars
          .map((c, i) => {
            if (STATIC.test(c) || t >= i * stagger + hold) return c
            done = false
            return glyphs[i]
          })
          .join('')
        setDisplay(out)
        if (!done) frame.current = requestAnimationFrame(tick)
      }

      frame.current = requestAnimationFrame(tick)
    },
    [text, stagger, hold],
  )

  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  useEffect(() => setDisplay(text), [text])

  return [display, play] as const
}
