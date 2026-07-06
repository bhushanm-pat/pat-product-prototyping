/** Pure helpers for the popover date-range picker. ISO-only at the
 *  boundary (`YYYY-MM-DD`); the calendar grid works in plain
 *  `{year, month, day}` triples to dodge UTC/local pitfalls. */

/** Year/month/day triple. `month` is 1-based for human readability. */
export interface DateParts {
  year: number
  month: number
  day: number
}

/** Year/month pair identifying a visible calendar pane. */
export interface VisibleMonth {
  year: number
  month: number
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/

/** Parse an ISO `YYYY-MM-DD` into parts; returns null for empty / malformed. */
export function parseIsoDate(s: string): DateParts | null {
  if (s.length === 0) return null
  const m = ISO_RE.exec(s)
  if (m === null) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null
  if (month < 1 || month > 12 || day < 1) return null
  if (day > daysInMonth(year, month)) return null
  return { year, month, day }
}

/** Zero-pads a one-digit number to two characters for ISO date formatting. */
function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

/** Render a parts triple back into an ISO `YYYY-MM-DD` string. */
export function formatIsoDate(p: DateParts): string {
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}

/** Stable comparator. Returns negative / 0 / positive. */
export function comparePart(a: DateParts, b: DateParts): number {
  if (a.year !== b.year) return a.year - b.year
  if (a.month !== b.month) return a.month - b.month
  return a.day - b.day
}

/** True when `target` lies within the inclusive [start, end] window. */
export function isWithinRange(target: DateParts, start: DateParts | null, end: DateParts | null): boolean {
  if (start === null || end === null) return false
  return comparePart(target, start) >= 0 && comparePart(target, end) <= 0
}

/** True when `a` and `b` refer to the same calendar day. */
export function sameDay(a: DateParts | null, b: DateParts | null): boolean {
  if (a === null || b === null) return false
  return a.year === b.year && a.month === b.month && a.day === b.day
}

/** Number of days in the given month (1-based month). */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/** ISO weekday (1 = Monday, 7 = Sunday) for the first of the given month. */
export function firstWeekdayOfMonth(year: number, month: number): number {
  const jsDay = new Date(year, month - 1, 1).getDay()
  return jsDay === 0 ? 7 : jsDay
}

/** Step a `{year, month}` pointer N months forward (negative = backward). */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta
  return {
    year: Math.floor(total / 12),
    month: (((total % 12) + 12) % 12) + 1,
  }
}

/** Computes the next start/end pair given the currently picked day. */
export function nextDateRangeSelection(
  start: DateParts | null,
  end: DateParts | null,
  picked: DateParts,
): { start: DateParts | null; end: DateParts | null } {
  if (start === null || end !== null) {
    return { start: picked, end: null }
  }
  if (comparePart(picked, start) < 0) {
    return { start: picked, end: null }
  }
  return { start, end: picked }
}

/** Picks the leftmost month to show when the popover first opens. */
export function initialVisibleMonth(
  start: DateParts | null,
  end: DateParts | null,
  fallback: DateParts = today(),
): VisibleMonth {
  if (start !== null) return { year: start.year, month: start.month }
  if (end !== null) return { year: end.year, month: end.month }
  return { year: fallback.year, month: fallback.month }
}

/** Clamp popover offset so the floating calendar stays inside the viewport. */
export function constrainPopoverLeft(
  rootLeft: number,
  popoverWidth: number,
  viewportWidth: number,
  edgePadding: number,
): number {
  const minLeft = edgePadding - rootLeft
  const maxLeft = viewportWidth - edgePadding - rootLeft - popoverWidth
  return Math.max(minLeft, Math.min(0, maxLeft))
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Compact display for a single date (`"Apr 1, 2026"`). */
export function formatDisplay(p: DateParts): string {
  return `${SHORT_MONTHS[p.month - 1]} ${p.day}, ${p.year}`
}

/** "MMM yyyy" header label for a calendar month. */
export function formatMonthHeader(year: number, month: number): string {
  return `${SHORT_MONTHS[month - 1]} ${year}`
}

/** Compact display for a range (`"Apr 1 – Apr 30, 2026"` when same year, etc). */
export function formatRangeDisplay(start: DateParts | null, end: DateParts | null): string {
  if (start === null && end === null) return ''
  if (start !== null && end === null) return `From ${formatDisplay(start)}`
  if (start === null && end !== null) return `Until ${formatDisplay(end)}`
  if (start !== null && end !== null) {
    if (sameDay(start, end)) return formatDisplay(start)
    if (start.year === end.year) {
      return `${SHORT_MONTHS[start.month - 1]} ${start.day} – ${SHORT_MONTHS[end.month - 1]} ${end.day}, ${start.year}`
    }
    return `${formatDisplay(start)} – ${formatDisplay(end)}`
  }
  return ''
}

/** Today's date in local time as a parts triple — used to seed the
 *  initial visible month and to render the "today" pill on the grid. */
export function today(): DateParts {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }
}
