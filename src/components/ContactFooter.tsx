import { useRef, useState } from 'react'
import { profile } from '../data/profile'
import { useScramble } from '../hooks/useScramble'
import styles from './ContactFooter.module.css'
import ScrambleText from './ScrambleText'
import LinkArrow from './LinkArrow'

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older Safari / unfocused documents: fall back to a hidden textarea.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

function CopyEmailButton() {
  const [copied, setCopied] = useState(false)
  const [label, play] = useScramble('Copy')
  const timer = useRef<number>()

  const copy = async () => {
    if (!(await copyText(profile.email))) return
    setCopied(true)
    play('Copied')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setCopied(false)
      play('Copy')
    }, 1800)
  }

  return (
    <>
      <button
        type="button"
        className={`${styles.copy} ${copied ? styles.copied : ''}`}
        onClick={copy}
        aria-label="Copy email address"
      >
        <span aria-hidden="true" className="scramble">
          <span className="scramble-size">Copied</span>
          <span>{label}</span>
        </span>
      </button>
      <span className="sr-only" role="status">
        {copied ? 'Email copied to clipboard' : ''}
      </span>
    </>
  )
}

export default function ContactFooter() {
  return (
    <footer id="contact" className={`section-border ${styles.footer}`}>
      <div className="container">
        <ScrambleText as="h2" className={styles.sectionLabel} text="05 / Contact" />

        <div className={styles.content}>
          <div className={styles.emailRow}>
            <a href={`mailto:${profile.email}`} className={styles.email}>
              {profile.email}
            </a>
            <CopyEmailButton />
          </div>

          <div className={styles.links}>
            <a href={profile.phoneHref}>{profile.phone}</a>
            <span className={styles.sep}>/</span>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <span className={styles.sep}>/</span>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <span className={styles.sep}>/</span>
            <a href={profile.resumePdf} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          </div>
        </div>

        <a href="#/running" className={styles.offClock} data-arrow>
          <span className={styles.offClockLabel}>Off the clock</span>
          <span className={styles.offClockLine}>
            I run marathons too. Usually tired, chasing a sub-3. <LinkArrow external={false} />
          </span>
        </a>

        <p className={styles.colophon}>
          Varun Gangadharan / Selected Works / {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
