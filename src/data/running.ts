/**
 * Running pane content. Races are the source of truth: PRs, the distance
 * filter counts and the progression charts are all derived from this list,
 * so adding a raced mile or 5K is a single new entry here.
 *
 * Routes are GPS traces from Garmin, simplified and normalised into a
 * 100×100 box (north up). The 2024 relay predates the watch, so its route is
 * a mask cut from the Strava share overlay instead.
 */

import generated from './running.generated.json'

/**
 * Strava profile. A plain https link: on phones with the Strava app installed
 * it opens in the app (universal link), everywhere else on the web. The follow
 * links stay hidden while this is empty.
 */
export const STRAVA_URL = 'https://www.strava.com/athletes/128746829'

export type Distance = 'Mile' | '5K' | '10K' | 'Half' | 'Marathon' | 'Relay'

/** Display order for the PR board and filters. */
export const DISTANCES: Distance[] = ['Mile', '5K', '10K', 'Half', 'Marathon', 'Relay']

/** Distances that get a PR slot even before they've been raced. */
export const PR_DISTANCES: Distance[] = ['Mile', '5K', '10K', 'Half', 'Marathon']

export interface Race {
  id: string
  name: string
  place: string
  date: string // ISO
  distance: Distance
  miles: number
  /** h:mm(:ss) as displayed. */
  time: string
  pace: string // per mile
  photo: string
  photoAlt: string
  /** CSS object-position for the card crop. */
  photoPos?: string
  route: { d: string } | { mask: string }
  recap: string
  note?: string
}

export const races: Race[] = [
  {
    id: 'illinois-2024',
    name: 'Illinois Marathon Relay',
    place: 'Champaign, IL',
    date: '2024-04-27',
    distance: 'Relay',
    miles: 6.81,
    time: '54:48',
    pace: '8:02',
    photo: '/images/run-illinois-2024.jpg',
    photoAlt: 'Varun smiling on the stadium field after the finish, holding a medal and a water bottle',
    photoPos: '50% 30%',
    route: { mask: '/images/run-route-illinois.png' },
    recap: 'Anchored the last 6.8 miles of a marathon relay. My first real race, and the one that got me hooked.',
    note: 'Anchor leg',
  },
  {
    id: 'dc-half-2024',
    name: 'Capital Crescent Half',
    place: 'Washington, DC',
    date: '2024-11-23',
    distance: 'Half',
    miles: 13.17,
    time: '1:52',
    pace: '8:31',
    photo: '/images/run-dc-half-2024.jpg',
    photoAlt: 'Varun running along a gravel riverside trail in a black hoodie',
    photoPos: '50% 35%',
    route: {
      d: 'M92.2 96.0 L83.7 94.4 L78.9 95.4 L68.9 91.0 L64.6 87.1 L62.5 84.3 L56.7 73.1 L48.6 64.6 L42.8 53.3 L39.6 49.8 L36.0 47.0 L32.7 37.0 L28.6 28.9 L26.3 25.4 L25.8 22.9 L23.3 18.8 L11.3 5.2 L10.0 4.4 L7.7 4.0',
    },
    recap: 'First half after a few months of consistent running. It made me want to race a lot more.',
  },
  {
    id: 'la-2025',
    name: 'Los Angeles Marathon',
    place: 'Los Angeles, CA',
    date: '2025-03-16',
    distance: 'Marathon',
    miles: 26.59,
    time: '3:55',
    pace: '8:51',
    photo: '/images/run-la-2025.jpg',
    photoAlt: 'Varun wrapped in a finisher heat sheet, holding up the LA Marathon medal',
    photoPos: '50% 30%',
    route: {
      d: 'M95.0 49.7 L94.3 49.4 L93.4 50.9 L90.6 51.0 L91.2 54.4 L93.0 56.2 L94.7 57.5 L95.5 55.8 L96.0 56.0 L95.4 57.6 L93.2 60.1 L93.8 60.9 L92.4 62.8 L92.1 62.4 L92.5 61.7 L91.3 60.8 L92.2 59.6 L91.5 58.8 L92.3 57.7 L89.2 53.8 L89.3 53.3 L86.5 51.8 L86.4 48.5 L85.0 48.6 L83.3 47.5 L81.7 45.8 L80.4 42.7 L74.6 37.4 L55.8 37.3 L55.4 39.0 L45.1 39.0 L38.3 42.5 L38.2 44.0 L38.8 45.2 L36.6 47.0 L36.6 51.2 L31.5 51.5 L31.0 51.9 L32.2 53.5 L28.9 53.6 L19.2 61.3 L15.4 62.6 L12.6 58.7 L10.3 59.8 L9.7 61.0 L8.2 59.6 L4.0 60.6',
    },
    recap: 'First marathon. No time goal. I just wanted to see how far I could take it.',
    note: 'Debut',
  },
  {
    id: 'georgetown-2025',
    name: 'Georgetown Spring Cleaning Half',
    place: 'Washington, DC',
    date: '2025-04-13',
    distance: 'Half',
    miles: 13.2,
    time: '1:42',
    pace: '7:44',
    photo: '/images/run-georgetown-2025.jpg',
    photoAlt: 'Varun and a friend posing with medals on the grass by the Potomac',
    photoPos: '50% 40%',
    route: {
      d: 'M92.2 96.0 L83.8 94.5 L78.9 95.4 L68.9 91.0 L64.6 87.2 L62.5 84.4 L56.3 72.6 L48.6 64.6 L42.8 53.4 L39.5 49.8 L35.4 46.6 L35.5 45.8 L33.0 37.5 L28.8 29.1 L26.3 25.5 L25.7 22.9 L23.3 18.9 L10.3 4.5 L7.7 4.0',
    },
    recap: 'Ran it four weeks after LA, on leftover marathon fitness, and finished ten minutes faster than my first half.',
  },
  {
    id: 'mcm-2025',
    name: 'Marine Corps Marathon',
    place: 'Washington, DC',
    date: '2025-10-26',
    distance: 'Marathon',
    miles: 26.61,
    time: '3:29',
    pace: '7:53',
    photo: '/images/run-mcm-2025.jpg',
    photoAlt: 'Varun in a red Marine Corps cape ringing the personal record bell',
    photoPos: '55% 40%',
    route: {
      d: 'M41.0 56.8 L37.5 49.8 L35.5 47.3 L35.3 42.2 L33.6 40.2 L32.1 39.7 L32.0 35.2 L26.2 35.0 L20.4 37.8 L16.6 37.9 L13.4 39.2 L8.6 40.2 L7.0 39.9 L5.0 38.4 L8.0 34.8 L10.6 34.3 L12.4 33.0 L15.4 33.0 L17.9 31.0 L20.2 30.0 L24.5 30.2 L31.7 32.8 L34.7 25.8 L40.6 25.8 L40.9 29.2 L47.6 29.3 L47.7 31.8 L46.8 31.4 L46.8 30.2 L47.5 27.0 L49.7 22.0 L51.1 20.6 L53.5 20.3 L54.0 19.1 L51.6 15.8 L45.9 11.4 L45.4 9.6 L45.9 8.5 L48.7 7.1 L49.8 5.9 L52.0 5.2 L53.0 4.0 L51.8 5.2 L49.8 5.8 L48.7 7.0 L46.5 7.9 L45.3 9.4 L46.0 11.9 L49.1 14.8 L52.2 16.6 L53.9 19.2 L53.2 20.3 L51.2 20.4 L50.1 21.2 L47.3 27.1 L46.5 31.1 L47.6 34.9 L47.5 40.7 L48.8 43.4 L52.0 45.2 L51.5 47.8 L52.5 49.8 L54.0 50.7 L59.7 51.1 L59.8 53.8 L58.4 55.1 L58.6 55.6 L63.1 59.7 L65.0 60.3 L65.5 61.5 L69.5 64.8 L73.4 69.3 L76.8 75.2 L83.2 90.0 L83.9 90.2 L84.4 89.7 L84.0 77.0 L81.7 68.5 L79.2 64.8 L72.0 57.8 L72.9 55.6 L72.0 53.9 L71.9 49.9 L68.7 50.8 L64.0 50.8 L63.6 50.2 L65.5 49.3 L69.5 50.0 L71.5 49.7 L72.6 48.1 L72.6 46.4 L73.6 46.1 L91.3 45.8 L91.9 44.9 L94.9 45.6 L94.6 46.8 L95.0 48.2 L92.0 48.9 L91.0 48.2 L82.5 48.4 L80.1 47.9 L78.3 48.5 L73.9 48.5 L73.8 55.0 L71.0 60.2 L69.1 61.5 L66.6 62.0 L65.5 62.9 L60.2 70.1 L55.8 77.9 L53.4 79.3 L50.2 80.0 L50.0 78.0 L51.7 78.4 L52.3 77.4 L51.9 76.9 L49.9 77.9 L49.7 81.1 L51.9 81.8 L52.6 83.9 L55.7 84.8 L55.0 87.2 L54.9 95.7 L55.6 96.0 L55.8 94.7 L55.2 94.3 L55.0 92.0 L55.0 86.5 L55.8 84.8 L53.2 83.9 L53.2 83.1 L53.6 82.2 L54.6 82.9 L55.6 82.0 L55.9 81.3 L54.7 80.1 L58.9 76.7 L59.6 75.3 L58.2 74.1 L55.1 73.3 L53.8 72.4 L52.0 68.7 L52.0 65.4 L50.8 63.2 L49.7 62.8 L46.7 64.2 L41.6 57.9 L37.1 49.4 L35.5 49.3 L35.1 47.8',
    },
    recap: 'A full summer of training for this one. 26 minutes faster than LA, and I got to ring the PR bell. The best part was how many of my friends came out to cheer me on.',
  },
  {
    id: 'brooklyn-2026',
    name: 'Brooklyn Half',
    place: 'Brooklyn, NY',
    date: '2026-04-26',
    distance: 'Half',
    miles: 13.31,
    time: '1:30',
    pace: '6:47',
    photo: '/images/run-brooklyn-2026.jpg',
    photoAlt: 'Varun mid-stride on a tree-lined Prospect Park road in a black singlet',
    photoPos: '50% 25%',
    route: {
      d: 'M69.6 11.7 L66.5 4.1 L63.4 4.3 L63.7 7.5 L63.2 11.5 L55.6 21.0 L54.5 23.8 L53.0 29.3 L53.2 32.3 L54.6 35.8 L59.1 40.7 L58.4 43.3 L56.1 43.8 L42.3 43.0 L42.2 39.8 L40.0 39.1 L40.0 38.1 L30.4 37.9 L32.5 40.3 L31.9 42.9 L32.9 48.5 L32.5 50.0 L41.7 54.5 L50.7 70.8 L52.0 72.1 L52.4 73.8 L65.2 77.3 L68.6 77.7 L65.3 77.4 L55.2 74.3 L52.8 74.1 L58.8 86.0 L58.3 87.2 L59.4 95.9 L58.2 95.2 L58.5 93.4 L57.9 90.6 L55.3 82.9 L53.0 80.6 L52.7 78.8 L53.2 77.1 L52.5 76.2 L51.4 76.5 L50.0 78.6 L49.8 82.2 L48.3 84.7 L44.9 87.9 L45.3 89.2 L49.6 91.7',
    },
    recap: 'Came back from a few injuries with a solid training block behind me and took twelve minutes off my half PR. I was ecstatic to finally race under 7:00/mile, felt great the whole way, and had all my friends there. Such a wholesome day.',
  },
  {
    id: 'chicago-2026',
    name: 'Chicago Half Marathon',
    place: 'Chicago, IL',
    date: '2026-09-27',
    distance: 'Half',
    miles: 13.19,
    time: '1:29',
    pace: '6:47',
    photo: '/images/run-chicago-2026.jpg',
    photoAlt: 'Varun and a friend biting their finisher medals after the Chicago Half',
    photoPos: '50% 30%',
    route: {
      d: 'M64.5 89.7 L67.4 89.0 L65.1 83.9 L64.3 78.8 L62.4 75.6 L62.3 73.9 L63.3 70.4 L61.3 66.2 L60.7 60.6 L57.2 56.6 L52.6 49.3 L49.6 46.0 L45.5 38.7 L43.1 32.7 L37.4 24.7 L35.3 15.1 L37.4 24.6 L38.2 25.7 L36.9 22.3 L36.4 17.7 L32.5 4.0 L36.4 17.4 L36.9 22.4 L37.7 24.7 L43.2 32.4 L45.8 38.8 L49.7 45.7 L53.5 49.9 L57.4 56.6 L60.1 59.2 L61.1 60.9 L61.5 66.2 L63.5 70.5 L62.6 73.4 L62.5 75.5 L64.4 78.7 L65.2 83.9 L67.5 88.8 L66.6 92.7 L67.2 95.5 L63.6 95.2 L58.1 96.0 L57.6 93.5 L58.6 90.1',
    },
    recap: "An inconsistent summer of training left me disappointed on race day. I didn't pace it well and think I could've squeezed out a better race, but it was still a PR and a lovely day.",
  },
]

/**
 * Fastest efforts from training (Garmin best efforts), shown for distances not
 * yet raced. Refreshed by the weekly Garmin sync.
 */
export const trainingBests: Partial<Record<Distance, { time: string; date: string }>> = generated.trainingBests ?? {}

const MONTH_YEAR = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const monthYear = (iso: string) => MONTH_YEAR.format(new Date(iso + 'T00:00:00Z'))

/**
 * Totals and weekly mileage come from `running.generated.json`, which the
 * weekly Garmin sync (scripts/sync-running.sh) rewrites.
 * Everything hand-written (races, recaps, goals) stays in this file.
 */
export const stats = {
  yearMiles: generated.yearMiles,
  year: generated.year,
  loggedMiles: generated.loggedMiles,
  loggedSince: monthYear(generated.loggedSince),
  runs: generated.runs,
  peakWeek: generated.peakWeek,
  updated: monthYear(generated.updated),
}

/** Weekly mileage (Mon–Sun), oldest first. */
export const weeklyMileage = {
  start: generated.weekly.start,
  miles: generated.weekly.miles,
  /** Shaded stretches with a short label. Dates are week starts. */
  notes: [{ from: '2025-11-03', to: '2025-12-01', label: 'Injury + rebuild' }],
}

export interface Milestone {
  when: string
  date?: string // ISO, for the live countdown
  where?: string
  title: string
  target: string
}

export const roadAhead: Milestone[] = [
  {
    when: 'Feb 7, 2027',
    date: '2027-02-07',
    where: 'Huntington Beach, CA',
    title: 'Surf City Marathon',
    target: 'Sub-3:00 · 6:52/mi',
  },
  { when: 'Spring–Summer 2027', title: 'Mile → 5K block', target: 'First raced mile + 5K' },
  { when: 'Fall 2027', title: 'Marathon, TBD', target: 'The BQ attempt' },
  { when: 'The goal', title: 'Boston qualifier', target: '2:55 standard · ~2:50 to get in' },
]

// ── Derived helpers ───────────────────────────────────────────────

const LONG: Distance[] = ['Half', 'Marathon']

/**
 * Time string → seconds. Two-part times are h:mm for a half or longer
 * ("1:29") and mm:ss for anything shorter ("19:56", "5:58").
 */
export function toSeconds(time: string, distance: Distance): number {
  const parts = time.split(':').map(Number)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return LONG.includes(distance) ? parts[0] * 3600 + parts[1] * 60 : parts[0] * 60 + parts[1]
}

export const racesByDate = [...races].sort((a, b) => a.date.localeCompare(b.date))

/** Each race's improvement over the previous best at its distance. */
export function raceDeltas(): Record<string, { pr: boolean; deltaMin?: number; first?: boolean }> {
  const best: Partial<Record<Distance, number>> = {}
  const out: Record<string, { pr: boolean; deltaMin?: number; first?: boolean }> = {}
  for (const r of racesByDate) {
    if (r.distance === 'Relay') {
      out[r.id] = { pr: false }
      continue
    }
    const t = toSeconds(r.time, r.distance)
    const prev = best[r.distance]
    if (prev === undefined) {
      out[r.id] = { pr: true, first: true }
      best[r.distance] = t
    } else if (t < prev) {
      out[r.id] = { pr: true, deltaMin: Math.round((prev - t) / 60) }
      best[r.distance] = t
    } else {
      out[r.id] = { pr: false }
    }
  }
  return out
}

export function personalBests() {
  return PR_DISTANCES.map((distance) => {
    const raced = races.filter((r) => r.distance === distance)
    const best = raced.sort((a, b) => toSeconds(a.time, a.distance) - toSeconds(b.time, b.distance))[0]
    return { distance, race: best, training: trainingBests[distance], count: raced.length }
  })
}
