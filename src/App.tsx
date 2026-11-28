import { useState, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { prefersReducedMotion } from './hooks/useMotion'
import Navigation from './components/Navigation'
import HeroIndex from './components/HeroIndex'
import ArchiveSection from './components/ArchiveSection'
import ResearchSection from './components/ResearchSection'
import ResumeSection from './components/ResumeSection'
import ContactFooter from './components/ContactFooter'

function getInitialTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem('theme')
  if (stored === 'dark' || stored === 'light') return stored
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  /**
   * Circular wipe: the new theme grows out of the toggle button via the View
   * Transitions API. Browsers without it (or reduced-motion users) just swap.
   */
  const toggleTheme = (origin?: { x: number; y: number }) => {
    const next = theme === 'light' ? 'dark' : 'light'
    const apply = () => {
      flushSync(() => setTheme(next))
      document.documentElement.setAttribute('data-theme', next)
    }

    if (!document.startViewTransition || prefersReducedMotion() || !origin) {
      apply()
      return
    }

    const { x, y } = origin
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const root = document.documentElement
    root.classList.add('theme-switching')

    const transition = document.startViewTransition(apply)
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    transition.finished.finally(() => root.classList.remove('theme-switching'))
  }

  return (
    <>
      <Navigation theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroIndex />
        <ArchiveSection />
        <ResearchSection />
        <ResumeSection />
        <ContactFooter />
      </main>
    </>
  )
}
