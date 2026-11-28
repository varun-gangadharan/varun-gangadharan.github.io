import { createElement, useEffect } from 'react'
import type { HTMLAttributes } from 'react'
import { useInView } from '../hooks/useMotion'
import { useScramble } from '../hooks/useScramble'

interface Props extends HTMLAttributes<HTMLElement> {
  text: string
  as?: 'span' | 'h2' | 'h3' | 'p'
  /** 'view' decodes once on scroll-in; 'hover' re-decodes on each hover. */
  trigger?: 'view' | 'hover'
}

/**
 * Screen readers get the plain text via a visually hidden copy; the animated characters
 * are aria-hidden so assistive tech never reads glyph noise.
 */
export default function ScrambleText({ text, as = 'span', trigger = 'view', ...rest }: Props) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.6 })
  const [display, play] = useScramble(text)

  useEffect(() => {
    if (trigger === 'view' && inView) play()
  }, [trigger, inView, play])

  const hoverProps =
    trigger === 'hover'
      ? { onMouseEnter: () => play(), onFocus: () => play() }
      : {}

  return createElement(
    as,
    { ...rest, ref, ...hoverProps },
    createElement('span', { className: 'sr-only' }, text),
    // The final text reserves the width so glyph swaps never shift layout.
    createElement(
      'span',
      { 'aria-hidden': true, className: 'scramble' },
      createElement('span', { className: 'scramble-size' }, text),
      createElement('span', null, display),
    ),
  )
}
