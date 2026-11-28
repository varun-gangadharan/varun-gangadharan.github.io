import { useState } from 'react'
import type { Race } from '../../data/running'
import { useInView } from '../../hooks/useMotion'
import styles from './Running.module.css'

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

export function formatMonth(iso: string) {
  return MONTH.format(new Date(iso + 'T00:00:00Z'))
}

interface Props {
  race: Race
  number: number
  badge?: string
}

/**
 * Photo with a hand-built "share overlay": the GPS route draws itself in when
 * the card scrolls into view and again on every hover.
 */
export default function RaceCard({ race, number, badge }: Props) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.35 })
  // Bumping the key remounts the route so its draw animation replays.
  const [replay, setReplay] = useState(0)

  return (
    <article
      ref={ref}
      className={`${styles.card} ${inView ? styles.cardIn : ''}`}
      onMouseEnter={() => inView && setReplay((n) => n + 1)}
    >
      <div className={styles.cardMedia}>
        <img
          src={race.photo}
          alt={race.photoAlt}
          loading="lazy"
          decoding="async"
          width={1050}
          height={1400}
          style={{ objectPosition: race.photoPos }}
          className={styles.cardImg}
        />
        <div className={styles.cardShade} aria-hidden="true" />

        <div className={styles.cardTop}>
          {badge ? <span className={styles.badge}>{badge}</span> : <span />}
          <span className={styles.cardNo}>No. {String(number).padStart(2, '0')}</span>
        </div>

        <div className={styles.overlay}>
          <dl className={styles.overlayStats}>
            <div>
              <dt>Distance</dt>
              <dd>
                {race.miles.toFixed(2)}
                <small> mi</small>
              </dd>
            </div>
            <div>
              <dt>Pace</dt>
              <dd>
                {race.pace}
                <small> /mi</small>
              </dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{race.time}</dd>
            </div>
          </dl>

          <div className={styles.routeBox} aria-hidden="true" key={replay}>
            {'d' in race.route ? (
              <svg viewBox="0 0 100 100" className={styles.route}>
                <path d={race.route.d} pathLength={1} />
              </svg>
            ) : (
              <div
                className={styles.routeMask}
                style={{ maskImage: `url(${race.route.mask})`, WebkitMaskImage: `url(${race.route.mask})` }}
              />
            )}
          </div>
        </div>
      </div>

      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{race.name}</h3>
        <p className={styles.cardMeta}>
          {race.distance === 'Relay' ? 'Relay leg' : race.distance === 'Half' ? 'Half marathon' : race.distance}
          <span aria-hidden="true"> · </span>
          {race.place}
          <span aria-hidden="true"> · </span>
          <time dateTime={race.date}>{formatMonth(race.date)}</time>
        </p>
        <p className={styles.cardRecap}>{race.recap}</p>
      </div>
    </article>
  )
}
