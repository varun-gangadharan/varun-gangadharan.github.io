import { useMemo, useState } from 'react'
import type { Distance } from '../../data/running'
import { racesByDate, toSeconds, weeklyMileage } from '../../data/running'
import { useInView } from '../../hooks/useMotion'
import styles from './Running.module.css'

const DAY = 86_400_000
const t = (iso: string) => Date.parse(iso + 'T00:00:00Z')

const fmtHM = (sec: number) => {
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  return `${h}:${String(m).padStart(2, '0')}`
}

// ── Finish-time progression ───────────────────────────────────────

const W = 560
const H = 260
const PAD = { l: 44, r: 20, t: 24, b: 30 }
const X0 = t('2024-09-01')
const X1 = t('2027-08-01')

interface Panel {
  distance: Distance
  title: string
  yMin: number
  yMax: number
  ticks: number[]
  goal?: { date: string; sec: number; label: string }
  line?: { sec: number; label: string }
}

const PANELS: Panel[] = [
  {
    distance: 'Half',
    title: 'Half marathon',
    yMin: 5100,
    yMax: 6900,
    ticks: [5400, 6000, 6600],
  },
  {
    distance: 'Marathon',
    title: 'Marathon',
    yMin: 10200,
    yMax: 14400,
    ticks: [10800, 12600, 14400],
    goal: { date: '2027-02-07', sec: 10799, label: 'Sub-3 · Feb ’27' },
    line: { sec: 10500, label: 'BQ 2:55' },
  },
]

const YEAR_TICKS = ['2025-01-01', '2026-01-01', '2027-01-01']

function ProgressionPanel({ panel }: { panel: Panel }) {
  const [ref, inView] = useInView<SVGSVGElement>({ threshold: 0.4 })
  const x = (iso: string) => PAD.l + ((t(iso) - X0) / (X1 - X0)) * (W - PAD.l - PAD.r)
  // Faster is higher: slowest times sit at the bottom, so improvement climbs.
  const y = (sec: number) => PAD.t + ((sec - panel.yMin) / (panel.yMax - panel.yMin)) * (H - PAD.t - PAD.b)

  const points = racesByDate
    .filter((r) => r.distance === panel.distance)
    .map((r) => ({ r, sec: toSeconds(r.time, r.distance), cx: x(r.date), cy: y(toSeconds(r.time, r.distance)) }))
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`).join(' ')
  const last = points[points.length - 1]

  return (
    <figure className={styles.panel}>
      <figcaption className={styles.panelTitle}>
        <span>{panel.title}</span>
        <span className={styles.panelDelta}>
          {fmtHM(points[0].sec)} → {fmtHM(last.sec)}
        </span>
      </figcaption>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        className={`${styles.chart} ${inView ? styles.chartIn : ''}`}
        role="img"
        aria-label={`${panel.title} finish times: ${points.map((p) => `${p.r.name} ${p.r.time}`).join(', ')}`}
      >
        {panel.ticks.map((s) => (
          <g key={s}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(s)} y2={y(s)} className={styles.grid} />
            <text x={PAD.l - 8} y={y(s) + 4} textAnchor="end" className={styles.axis}>
              {fmtHM(s)}
            </text>
          </g>
        ))}
        {YEAR_TICKS.map((iso) => (
          <text key={iso} x={x(iso)} y={H - 8} textAnchor="middle" className={styles.axis}>
            {iso.slice(0, 4)}
          </text>
        ))}

        {panel.line && (
          <g className={styles.bqLine}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(panel.line.sec)} y2={y(panel.line.sec)} />
            <text x={PAD.l + 6} y={y(panel.line.sec) - 6}>
              {panel.line.label}
            </text>
          </g>
        )}

        <path d={d} pathLength={1} className={styles.progressLine} />

        {panel.goal && (
          <g className={styles.goal}>
            <path
              d={`M${last.cx} ${last.cy} L${x(panel.goal.date)} ${y(panel.goal.sec)}`}
              className={styles.goalLine}
            />
            <circle cx={x(panel.goal.date)} cy={y(panel.goal.sec)} r={5} className={styles.goalDot} />
            <text x={x(panel.goal.date) + 10} y={y(panel.goal.sec) + 5} className={styles.goalLabel}>
              {panel.goal.label}
            </text>
          </g>
        )}

        {points.map((p, i) => (
          <g key={p.r.id} className={styles.point} style={{ '--i': i } as React.CSSProperties}>
            <circle cx={p.cx} cy={p.cy} r={4.5} />
            <text x={p.cx} y={p.cy - 12} textAnchor="middle">
              {p.r.time}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}

export function ProgressionCharts() {
  return (
    <div className={styles.panels}>
      {PANELS.map((p) => (
        <ProgressionPanel key={p.distance} panel={p} />
      ))}
    </div>
  )
}

// ── Weekly mileage ────────────────────────────────────────────────

const MW = 1000
const MH = 200
const MPAD = { l: 4, r: 4, t: 46, b: 22 }
const WEEK_FMT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const RACE_TAGS: Record<string, string> = {
  'dc-half-2024': 'DC ½',
  'la-2025': 'LA',
  'georgetown-2025': 'GTown ½',
  'mcm-2025': 'MCM',
  'brooklyn-2026': 'BK ½',
  'chicago-2026': 'CHI ½',
}

export function MileageChart() {
  const [ref, inView] = useInView<SVGSVGElement>({ threshold: 0.3 })
  const [hover, setHover] = useState<number | null>(null)
  const { miles, start, notes } = weeklyMileage
  const start0 = t(start)
  const n = miles.length
  const max = 80
  const bw = (MW - MPAD.l - MPAD.r) / n
  const bx = (i: number) => MPAD.l + i * bw
  const by = (v: number) => MPAD.t + (1 - v / max) * (MH - MPAD.t - MPAD.b)
  const weekOf = (iso: string) => Math.floor((t(iso) - start0) / (7 * DAY))

  const markers = useMemo(
    () =>
      racesByDate
        .filter((r) => RACE_TAGS[r.id] && weekOf(r.date) >= 0)
        .map((r, k) => ({ id: r.id, i: weekOf(r.date), tag: RACE_TAGS[r.id], row: k % 2 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const years = ['2025-01-01', '2026-01-01'].map((iso) => ({ iso, i: weekOf(iso) }))
  const readout =
    hover === null
      ? null
      : { week: WEEK_FMT.format(new Date(start0 + hover * 7 * DAY)), mi: miles[hover] }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * MW
    const i = Math.floor((px - MPAD.l) / bw)
    setHover(i >= 0 && i < n ? i : null)
  }

  return (
    <figure className={styles.mileage}>
      <figcaption className={styles.panelTitle}>
        <span>Weekly mileage</span>
        <span className={styles.readout} aria-live="polite">
          {readout ? (
            <>
              Week of {readout.week} · <strong>{readout.mi.toFixed(1)} mi</strong>
            </>
          ) : (
            'Hover a week'
          )}
        </span>
      </figcaption>
      <svg
        ref={ref}
        viewBox={`0 0 ${MW} ${MH}`}
        className={`${styles.chart} ${styles.mileageSvg} ${inView ? styles.chartIn : ''}`}
        role="img"
        aria-label={`Weekly running mileage since ${start}, peaking at ${Math.max(...miles)} miles`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {notes.map((note) => {
          const a = weekOf(note.from)
          const b = weekOf(note.to) + 1
          return (
            <g key={note.label} className={styles.noteBand}>
              <rect x={bx(a)} y={MPAD.t - 6} width={(b - a) * bw} height={MH - MPAD.t - MPAD.b + 6} />
              <text x={bx(a) + ((b - a) * bw) / 2} y={MPAD.t + 18} textAnchor="middle">
                {note.label}
              </text>
            </g>
          )
        })}

        {[20, 40, 60].map((v) => (
          <g key={v}>
            <line x1={MPAD.l} x2={MW - MPAD.r} y1={by(v)} y2={by(v)} className={styles.grid} />
            <text x={MPAD.l + 2} y={by(v) - 4} className={styles.axis}>
              {v} mi
            </text>
          </g>
        ))}

        {miles.map((v, i) => (
          <rect
            key={i}
            x={bx(i) + 0.8}
            width={Math.max(bw - 1.6, 1)}
            y={by(v)}
            height={MH - MPAD.b - by(v)}
            className={`${styles.mbar} ${hover === i ? styles.mbarHover : ''}`}
            style={{ '--i': i } as React.CSSProperties}
          />
        ))}

        {markers.map((m) => (
          <g key={m.id} className={styles.marker}>
            <line x1={bx(m.i) + bw / 2} x2={bx(m.i) + bw / 2} y1={m.row ? 33 : 17} y2={MH - MPAD.b} />
            <text x={bx(m.i) + bw / 2} y={m.row ? 28 : 12} textAnchor="middle">
              {m.tag}
            </text>
          </g>
        ))}

        {years.map((yr) => (
          <text key={yr.iso} x={bx(yr.i)} y={MH - 4} className={styles.axis}>
            {yr.iso.slice(0, 4)}
          </text>
        ))}
      </svg>
    </figure>
  )
}
