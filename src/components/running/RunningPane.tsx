import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DISTANCES, STRAVA_URL, personalBests, raceDeltas, races, roadAhead, stats } from '../../data/running'
import type { Distance } from '../../data/running'
import { centerOf } from '../../hooks/circularWipe'
import type { Point } from '../../hooks/circularWipe'
import ScrambleText from '../ScrambleText'
import LinkArrow from '../LinkArrow'
import RaceCard, { formatMonth } from './RaceCard'
import { MileageChart, ProgressionCharts } from './Charts'
import { FinishLine, RollingNumber, RouteReel, ScrollOdometer, StatusLine } from './Flair'
import styles from './Running.module.css'

const RUNCOACH_URL = 'https://github.com/varun-gangadharan/runcoach'

const REEL = [...races]
  .sort((a, b) => b.date.localeCompare(a.date))
  .flatMap((r) => ('d' in r.route ? [{ id: r.id, d: r.route.d, name: r.name, time: r.time, year: r.date.slice(0, 4) }] : []))

function daysUntil(iso: string) {
  const ms = Date.parse(iso + 'T00:00:00') - Date.now()
  return Math.max(0, Math.ceil(ms / 86_400_000))
}

function Section({ label, title, children, id }: { label: string; title?: string; children: React.ReactNode; id?: string }) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.sectionHead}>
        <ScrambleText as="h2" className={styles.sectionLabel} text={label} />
        {title && <p className={styles.sectionTitle}>{title}</p>}
      </div>
      {children}
    </section>
  )
}

function PrBoard() {
  const bests = personalBests()
  return (
    <div className={styles.prBoard}>
      {bests.map((b, i) => (
        <div
          key={b.distance}
          className={`${styles.prCell} ${b.race ? '' : styles.prOpen}`}
          style={{ '--i': i } as React.CSSProperties}
        >
          <span className={styles.prDistance}>{b.distance}</span>
          {b.race ? (
            <>
              <span className={styles.prTime}>{b.race.time}</span>
              <span className={styles.prSource}>
                {b.race.name.replace(/ Marathon$| Half Marathon$/, '')} · {formatMonth(b.race.date)}
              </span>
            </>
          ) : (
            <>
              <span className={`${styles.prTime} ${styles.prUnraced}`}>Unraced</span>
              <span className={styles.prSource}>
                {b.training ? <>Training best <strong>{b.training.time}</strong></> : 'Coming 2027'}
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

function RaceLog() {
  const deltas = useMemo(raceDeltas, [])
  const newestFirst = useMemo(() => [...races].sort((a, b) => b.date.localeCompare(a.date)), [])
  const counts = useMemo(() => {
    const c: Partial<Record<Distance, number>> = {}
    for (const r of races) c[r.distance] = (c[r.distance] ?? 0) + 1
    return c
  }, [])
  const filters: (Distance | 'All')[] = ['All', ...DISTANCES.filter((d) => d !== 'Relay' || counts.Relay)]
  const [active, setActive] = useState<Distance | 'All'>('All')

  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active]
      if (el) setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  const shown = active === 'All' ? newestFirst : newestFirst.filter((r) => r.distance === active)
  const number = (id: string) => [...races].sort((a, b) => a.date.localeCompare(b.date)).findIndex((r) => r.id === id) + 1

  const badgeFor = (id: string, note?: string) => {
    const d = deltas[id]
    if (d?.deltaMin) return `PR −${d.deltaMin} min`
    if (d?.first) return note ?? 'First'
    return note
  }

  return (
    <>
      <div className={styles.filters} role="toolbar" aria-label="Filter races by distance">
        {filters.map((f) => {
          const count = f === 'All' ? races.length : counts[f] ?? 0
          return (
            <button
              key={f}
              ref={(el) => {
                refs.current[f] = el
              }}
              className={`${styles.filter} ${active === f ? styles.filterActive : ''}`}
              aria-pressed={active === f}
              disabled={count === 0}
              title={count === 0 ? 'Not raced yet. On the 2027 calendar.' : undefined}
              onClick={() => setActive(f)}
            >
              {f === 'Half' ? 'Half' : f === 'Marathon' ? 'Full' : f}
              <sup>{count}</sup>
            </button>
          )
        })}
        {pill && (
          <span
            className={styles.filterPill}
            style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className={styles.cards}>
        {shown.map((r) => (
          <RaceCard key={r.id} race={r} number={number(r.id)} badge={badgeFor(r.id, r.note)} />
        ))}
      </div>
    </>
  )
}

function UpNext() {
  const [next, ...later] = roadAhead
  return (
    <div className={styles.next}>
      <div className={styles.nextFeature}>
        <p className={styles.nextWhen}>
          {next.when} · {next.where}
        </p>
        <h3 className={styles.nextTitle}>{next.title}</h3>
        <p className={styles.nextCount}>
          <RollingNumber value={String(daysUntil(next.date!))} />
          <span>days to go</span>
        </p>
        <p className={styles.nextGoal}>
          <span>Goal</span> {next.target}
        </p>
      </div>

      <ol className={styles.nextList}>
        {later.map((m) => (
          <li key={m.title}>
            <span className={styles.nextListWhen}>{m.when}</span>
            <span className={styles.nextListTitle}>{m.title}</span>
            <span className={styles.nextListTarget}>{m.target}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function RunningPane({ onClose }: { onClose: (from?: Point) => void }) {
  const paneRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const returnFocus = document.activeElement as HTMLElement | null
    const behind = Array.from(document.querySelectorAll<HTMLElement>('#root > nav, #root > main'))
    const prevTitle = document.title

    // Keep the scrollbar's space reserved so locking scroll doesn't resize the
    // viewport (which would also abort the opening wipe).
    root.style.scrollbarGutter = 'stable'
    root.style.overflow = 'hidden'
    behind.forEach((el) => el.setAttribute('inert', ''))
    document.title = 'Running · Varun Gangadharan'
    backRef.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(backRef.current ? centerOf(backRef.current) : undefined)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      root.style.overflow = ''
      root.style.scrollbarGutter = ''
      behind.forEach((el) => el.removeAttribute('inert'))
      document.title = prevTitle
      window.removeEventListener('keydown', onKey)
      returnFocus?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  const close = (e: React.MouseEvent<HTMLElement>) => onClose(centerOf(e.currentTarget))

  return (
    <div
      ref={paneRef}
      className={styles.pane}
      role="dialog"
      aria-modal="true"
      aria-labelledby="running-title"
    >
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <button ref={backRef} className={styles.back} onClick={close}>
            <span className={styles.backArrow} aria-hidden="true">←</span>
            <ScrambleText text="Back to work" trigger="hover" />
          </button>
          <span className={styles.barTitle}>Off the clock</span>
          <ScrollOdometer scroller={paneRef} />
        </div>
      </header>

      <div className={styles.body}>
        <section className={styles.hero}>
          <RouteReel items={REEL} />
          <ScrambleText as="p" className={styles.sectionLabel} text="R1 / Running" />
          <h1 id="running-title" className={styles.headline}>
            Self-coached. Data-driven. <span className={styles.headlineAccent}>Usually tired.</span>
          </h1>
          <StatusLine />
          <p className={styles.intro}>
            I write my own training and adjust every block with{' '}
            <a href={RUNCOACH_URL} target="_blank" rel="noopener noreferrer" data-arrow className={styles.inlineLink}>
              RunCoach
              <LinkArrow />
            </a>
            , an MCP server I built on my own run data. Seven races in, from a 6.8-mile relay leg to two marathons.
            Now chasing a sub-3 marathon, then a Boston qualifier.
          </p>
          {STRAVA_URL && (
            <a href={STRAVA_URL} target="_blank" rel="noopener noreferrer" data-arrow className={styles.follow}>
              <span className={styles.followDot} aria-hidden="true" />
              Follow along on Strava
              <LinkArrow />
            </a>
          )}

          <dl className={styles.stats}>
            <div>
              <dt>Miles in {stats.year}</dt>
              <dd>
                <RollingNumber value={stats.yearMiles.toLocaleString('en-US')} />
              </dd>
            </div>
            <div>
              <dt>Miles since {stats.loggedSince}</dt>
              <dd>
                <RollingNumber value={stats.loggedMiles.toLocaleString('en-US')} />
              </dd>
            </div>
            <div>
              <dt>Runs</dt>
              <dd>
                <RollingNumber value={String(stats.runs)} />
              </dd>
            </div>
            <div>
              <dt>Biggest week (mi)</dt>
              <dd>
                <RollingNumber value={stats.peakWeek.toFixed(1)} />
              </dd>
            </div>
          </dl>
        </section>

        <Section label="R2 / Personal bests" title="I know I need to lock in on the shorter distances. Trust, I will be terrorizing local 5Ks in 2027.">
          <PrBoard />
        </Section>

        <Section label="R3 / Races" title="Every race so far, newest first. Routes are drawn from my watch's GPS.">
          <RaceLog />
        </Section>

        <Section label="R4 / Progression" title="Finish times over time.">
          <ProgressionCharts />
          <MileageChart />
        </Section>

        <Section label="R5 / Next" title="The road to Boston.">
          <UpNext />
        </Section>

        <FinishLine />

        <footer className={styles.paneFooter}>
          <p>
            Data from Garmin · Updated {stats.updated}
            {STRAVA_URL && (
              <>
                {' · '}
                <a href={STRAVA_URL} target="_blank" rel="noopener noreferrer" data-arrow className={styles.footerLink}>
                  Strava
                  <LinkArrow />
                </a>
              </>
            )}
          </p>
          <button className={styles.back} onClick={close}>
            <span className={styles.backArrow} aria-hidden="true">←</span>
            Back to work
          </button>
        </footer>
      </div>
    </div>
  )
}
