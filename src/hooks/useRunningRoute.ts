import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { centerOf, circularWipe } from './circularWipe'
import type { Point } from './circularWipe'

export const RUNNING_HASH = '#/running'

const isRunning = () => window.location.hash === RUNNING_HASH

/**
 * Open state for the running pane, kept in the URL hash so the pane is
 * deep-linkable and the browser back button closes it.
 *
 * Any plain `<a href="#/running">` opens it: a capture-phase click listener
 * remembers where the click happened so the circular wipe grows from the link.
 */
export function useRunningRoute() {
  const [open, setOpen] = useState(isRunning)
  const openRef = useRef(open)
  const origin = useRef<Point | undefined>()
  // True when the pane was opened from inside the site, so closing can use
  // history.back() and restore the previous entry instead of stacking a new one.
  const openedInApp = useRef(false)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href="#/running"]')
      if (!link) return
      e.preventDefault()
      if (isRunning()) return
      origin.current = e.detail === 0 ? centerOf(link) : { x: e.clientX, y: e.clientY }
      openedInApp.current = true
      history.pushState(null, '', RUNNING_HASH)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    }

    const sync = () => {
      const next = isRunning()
      if (next === openRef.current) return
      openRef.current = next
      circularWipe(() => flushSync(() => setOpen(next)), origin.current)
      origin.current = undefined
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const close = useCallback((from?: Point) => {
    origin.current = from
    if (openedInApp.current) {
      openedInApp.current = false
      history.back()
    } else {
      history.replaceState(null, '', window.location.pathname + window.location.search)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    }
  }, [])

  return { open, close }
}
