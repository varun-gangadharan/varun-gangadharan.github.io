import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../hooks/useMotion'
import CompileName from './CompileName'
import styles from './UndoName.module.css'

interface Word {
  text: string
  className?: string
}

interface Props {
  words: Word[]
  label: string
  className?: string
}

type Step =
  | { kind: 'pause'; ms: number }
  | { kind: 'type'; word: number; text: string }
  | { kind: 'select'; word: number; count: number }
  | { kind: 'undo'; word: number; count: number }

/** Where the deliberate typo goes in the last name: drop one letter near the end. */
function typoOf(word: string) {
  const i = Math.max(1, word.length - 3)
  return { typo: word.slice(0, i) + word.slice(i + 1), keep: i, rest: word.slice(i) }
}

function buildScript(words: Word[]): Step[] {
  const [first, last] = words.map((w) => w.text)
  const { typo, keep, rest } = typoOf(last)
  return [
    { kind: 'pause', ms: 700 },
    { kind: 'type', word: 0, text: first },
    { kind: 'pause', ms: 420 },
    { kind: 'type', word: 1, text: typo },
    { kind: 'pause', ms: 750 },
    // Highlight the wrong tail, show the keystroke, rewind it, retype.
    { kind: 'select', word: 1, count: typo.length - keep },
    { kind: 'pause', ms: 550 },
    { kind: 'undo', word: 1, count: typo.length - keep },
    { kind: 'pause', ms: 380 },
    { kind: 'type', word: 1, text: rest },
    { kind: 'pause', ms: 1100 },
  ]
}

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/**
 * "Undo" reveal, a nod to Undo for Agents: the name is typed out with a typo
 * in the last name, a ⌘Z keystroke rewinds the mistake, and it's retyped
 * correctly. Hands off to CompileName (instant) so the weight wave still works.
 */
export default function UndoName({ words, label, className }: Props) {
  const [typed, setTyped] = useState<string[]>(() => words.map(() => ''))
  const [caretWord, setCaretWord] = useState(0)
  const [selected, setSelected] = useState(0)
  const [keycap, setKeycap] = useState(false)
  const [done, setDone] = useState(() => prefersReducedMotion())
  const textKey = useRef(words.map((w) => w.text).join('|')).current

  useEffect(() => {
    if (done) return
    let cancelled = false
    const buf = words.map(() => '')
    const sync = () => setTyped([...buf])

    const run = async () => {
      for (const step of buildScript(words)) {
        if (cancelled) return
        if (step.kind === 'pause') {
          await sleep(step.ms)
        } else if (step.kind === 'type') {
          setCaretWord(step.word)
          for (const ch of step.text) {
            if (cancelled) return
            buf[step.word] += ch
            sync()
            // Human-ish rhythm: a base beat with jitter, a touch slower on
            // the first letter of a word.
            await sleep(95 + Math.random() * 85 + (buf[step.word].length === 1 ? 120 : 0))
          }
        } else if (step.kind === 'select') {
          setSelected(step.count)
        } else if (step.kind === 'undo') {
          setKeycap(true)
          await sleep(260)
          const w = step.word
          const target = buf[w].length - step.count
          setSelected(0)
          // Rewind one character at a time, quicker than typing.
          while (buf[w].length > target) {
            if (cancelled) return
            buf[w] = buf[w].slice(0, -1)
            sync()
            await sleep(70)
          }
          await sleep(200)
          setKeycap(false)
        }
      }
      if (!cancelled) setDone(true)
    }

    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textKey])

  if (done) {
    return <CompileName instant words={words} label={label} className={className} />
  }

  return (
    <h1 className={`${styles.name} ${className ?? ''}`}>
      <span className="sr-only">{label}</span>
      {words.map((w, wi) => {
        const text = typed[wi]
        const sel = wi === caretWord ? Math.min(selected, text.length) : 0
        const plain = text.slice(0, text.length - sel)
        const picked = text.slice(text.length - sel)
        return (
          <span key={wi} className={`${styles.word} ${w.className ?? ''}`} aria-hidden="true">
            {plain}
            {picked && <span className={styles.selection}>{picked}</span>}
            {wi === caretWord && <span className={styles.caret} />}
            {/* Keeps the line's height before anything is typed on it. */}
            {'​'}
            {wi === 1 && keycap && <span className={styles.keycap}>⌘Z</span>}
          </span>
        )
      })}
    </h1>
  )
}
