import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import ScrambleText from './ScrambleText'
import styles from './Navigation.module.css'

const sections = [
  { id: 'index', label: 'Index' },
  { id: 'archive', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
]

interface Props {
  theme: 'light' | 'dark'
  onToggleTheme: (origin?: { x: number; y: number }) => void
}

export default function Navigation({ theme, onToggleTheme }: Props) {
  const [active, setActive] = useState('index')
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})

  // Active section = the last one whose top has crossed 40% of the viewport.
  // (An observer band missed sections that were already inside it.)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.4
      let current = sections[0].id
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) current = s.id
      }
      // At the very bottom the short footer can never reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1].id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Sliding underline: one indicator that travels to the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const link = linkRefs.current[active]
      if (link) setIndicator({ left: link.offsetLeft, width: link.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  // On narrow screens the link row scrolls sideways; keep the active one visible.
  useEffect(() => {
    const row = linksRef.current
    const link = linkRefs.current[active]
    if (!row || !link || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: link.offsetLeft - row.clientWidth / 2 + link.offsetWidth / 2, behavior: 'smooth' })
  }, [active])

  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <div className={styles.inner}>
        <div className={styles.links} ref={linksRef}>
          {sections.map((s) => (
            <a
              key={s.id}
              ref={(el) => {
                linkRefs.current[s.id] = el
              }}
              href={`#${s.id}`}
              className={`${styles.link} ${active === s.id ? styles.active : ''}`}
              aria-current={active === s.id ? 'true' : undefined}
            >
              <ScrambleText text={s.label} trigger="hover" />
            </a>
          ))}
          {indicator && (
            <span
              className={styles.indicator}
              style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
              aria-hidden="true"
            />
          )}
        </div>
        <a href="#/running" className={styles.run} aria-label="Running: races and training">
          <span className={styles.runDot} aria-hidden="true" />
          <ScrambleText text="Run" trigger="hover" />
        </a>
        <button
          className={styles.toggle}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
          }}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? 'DARK' : 'LIGHT'}
        </button>
      </div>
    </nav>
  )
}
