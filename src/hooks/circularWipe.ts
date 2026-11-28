import { prefersReducedMotion } from './useMotion'

export interface Point {
  x: number
  y: number
}

/**
 * Runs `apply` (a synchronous DOM update) inside a View Transition whose new
 * snapshot grows out of `origin` as a circle. Used by the theme toggle and the
 * running pane. Without View Transitions, reduced motion or an origin, it
 * just applies.
 */
export function circularWipe(apply: () => void, origin?: Point, duration = 650) {
  if (!document.startViewTransition || prefersReducedMotion() || !origin) {
    apply()
    return
  }

  const { x, y } = origin
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const root = document.documentElement
  root.classList.add('theme-switching')

  const transition = document.startViewTransition(apply)
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    // A skipped transition (e.g. the viewport resized mid-way) still applies
    // the update; there's just no animation to run.
    .catch(() => {})
  transition.finished.catch(() => {}).finally(() => root.classList.remove('theme-switching'))
}

/** Centre of an element, for use as a wipe origin. */
export function centerOf(el: Element): Point {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
