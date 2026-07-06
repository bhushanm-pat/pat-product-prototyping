/**
 * Format a timestamp into a short relative label ("2 min ago", "3 days ago")
 * without pulling in a full datetime library. Returns 'just now' when the
 * delta is < 30 seconds, falls back to the ISO date when the input isn't
 * parseable.
 *
 * Demo-side only — prod would use a proper i18n intl relative-time; good
 * enough for a back-office queue view.
 */
const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

/** One row of the relative-time scale: cap + step + singular/plural suffix. */
interface Unit {
  /** Upper bound (exclusive) of the unit. */
  cap: number
  /** Width of one step in the unit. */
  step: number
  /** Suffix when the count is 1. */
  singular: string
  /** Suffix when the count is not 1. */
  plural: string
}

const UNITS: readonly Unit[] = [
  { cap: MINUTE, step: SECOND, singular: 'sec', plural: 'sec' },
  { cap: HOUR, step: MINUTE, singular: 'min', plural: 'min' },
  { cap: DAY, step: HOUR, singular: 'hr', plural: 'hrs' },
  { cap: WEEK, step: DAY, singular: 'day', plural: 'days' },
  { cap: MONTH, step: WEEK, singular: 'wk', plural: 'wk' },
  { cap: YEAR, step: MONTH, singular: 'mo', plural: 'mo' },
]
const YEAR_UNIT: Unit = {
  cap: Infinity,
  step: YEAR,
  singular: 'yr',
  plural: 'yrs',
}

/** Coerce a timestamp-ish input to ms-since-epoch; null when unparseable. */
function parseTimestamp(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null
  const t = typeof input === 'number' ? input : Date.parse(input)
  if (!Number.isFinite(t)) return null
  return t
}

/** Pick the largest unit that still keeps `abs` below its cap. */
function chooseUnit(abs: number): Unit {
  for (const u of UNITS) if (abs < u.cap) return u
  return YEAR_UNIT
}

/** Format a timestamp as a relative label. */
export function formatRelativeTime(input: string | number | null | undefined, now: number = Date.now()): string {
  const t = parseTimestamp(input)
  if (t === null) {
    if (input === null || input === undefined) return 'unknown'
    return typeof input === 'string' ? input : 'unknown'
  }
  const delta = now - t
  const abs = Math.abs(delta)
  if (abs < 30 * SECOND) return 'just now'
  const suffix = delta >= 0 ? ' ago' : ' from now'
  const unit = chooseUnit(abs)
  const v = Math.round(abs / unit.step)
  const word = v === 1 ? unit.singular : unit.plural
  return `${String(v)} ${word}${suffix}`
}

/** Age in milliseconds between `now` and `input`; `null` when unparseable. */
export function ageMs(input: string | number | null | undefined, now: number = Date.now()): number | null {
  const t = parseTimestamp(input)
  if (t === null) return null
  return now - t
}
