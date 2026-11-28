import { useState, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { circularWipe } from './hooks/circularWipe'
import { useRunningRoute } from './hooks/useRunningRoute'
import Navigation from './components/Navigation'
import HeroIndex from './components/HeroIndex'
import ArchiveSection from './components/ArchiveSection'
import ResearchSection from './components/ResearchSection'
import ResumeSection from './components/ResumeSection'
import ContactFooter from './components/ContactFooter'
import RunningPane from './components/running/RunningPane'

function getInitialTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem('theme')
  if (stored === 'dark' || stored === 'light') return stored
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const running = useRunningRoute()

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
    circularWipe(() => {
      flushSync(() => setTheme(next))
      document.documentElement.setAttribute('data-theme', next)
    }, origin)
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
      {running.open && <RunningPane onClose={running.close} />}
    </>
  )
}
