import { type FC, type KeyboardEvent } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import {
  comparePart,
  type DateParts,
  daysInMonth,
  firstWeekdayOfMonth,
  formatMonthHeader,
  isWithinRange,
  sameDay,
  shiftMonth,
  today,
} from './dateRange'
import styles from './Calendar.module.css'

/** Props for {@link CalendarGrid}. */
export interface CalendarGridProps {
  visibleYear: number
  visibleMonth: number
  start: DateParts | null
  end: DateParts | null
  hover: DateParts | null
  onMonthChange: (year: number, month: number) => void
  onPick: (parts: DateParts) => void
  onHover: (parts: DateParts | null) => void
  /** Root testid; cells get `<testid>-day-<yyyy-mm-dd>`. */
  'data-testid': string
}

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const

/** Visual flags for one day cell — start/end/in-range/preview/today. */
interface CellState {
  isStart: boolean
  isEnd: boolean
  isInRange: boolean
  isInPreview: boolean
  isToday: boolean
}

/** Returns the inclusive lo/hi preview range while the user is mid-selection. */
function previewBounds(
  start: DateParts | null,
  end: DateParts | null,
  hover: DateParts | null,
): { lo: DateParts | null; hi: DateParts | null } {
  if (start === null || end !== null || hover === null) {
    return { lo: null, hi: null }
  }
  return comparePart(hover, start) < 0 ? { lo: hover, hi: start } : { lo: start, hi: hover }
}

/** Computes visual flags for one date cell from the current selection. */
function cellState(
  parts: DateParts,
  start: DateParts | null,
  end: DateParts | null,
  preview: { lo: DateParts | null; hi: DateParts | null },
  todayParts: DateParts,
): CellState {
  return {
    isStart: sameDay(parts, start),
    isEnd: sameDay(parts, end),
    isInRange: isWithinRange(parts, start, end),
    isInPreview: isWithinRange(parts, preview.lo, preview.hi),
    isToday: sameDay(parts, todayParts),
  }
}

/** Joins the CSS-module classes for a day cell from its computed state. */
function cellClassName(state: CellState): string {
  const cls = [styles.day]
  if (state.isInRange) cls.push(styles.dayInRange)
  if (state.isInPreview) cls.push(styles.dayInPreview)
  if (state.isStart) cls.push(styles.dayStart)
  if (state.isEnd) cls.push(styles.dayEnd)
  if (state.isToday) cls.push(styles.dayToday)
  return cls.join(' ')
}

/** Builds the 6×7 grid (42 slots) of date / placeholder cells. */
function buildSlots(year: number, month: number): readonly (DateParts | null)[] {
  const firstWeekday = firstWeekdayOfMonth(year, month)
  const total = daysInMonth(year, month)
  const slots: (DateParts | null)[] = []
  for (let i = 1; i < firstWeekday; i++) slots.push(null)
  for (let d = 1; d <= total; d++) slots.push({ year, month, day: d })
  while (slots.length < 42) slots.push(null)
  return slots
}

/** Props for one day cell button inside the calendar grid. */
interface DayCellProps {
  parts: DateParts | null
  start: DateParts | null
  end: DateParts | null
  preview: { lo: DateParts | null; hi: DateParts | null }
  todayParts: DateParts
  onPick: (parts: DateParts) => void
  onHover: (parts: DateParts | null) => void
  testid: string
}

/** Renders one day-of-month button or an empty grid slot for padding days. */
const DayCell: FC<DayCellProps> = ({ parts, start, end, preview, todayParts, onPick, onHover, testid }) => {
  if (parts === null) {
    return <span className={styles.dayEmpty} aria-hidden='true' />
  }
  const state = cellState(parts, start, end, preview, todayParts)
  const iso = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
  return (
    <Button
      type='button'
      variant='ghost'
      size='bare'
      className={cellClassName(state)}
      data-testid={`${testid}-day-${iso}`}
      onClick={() => onPick(parts)}
      onMouseEnter={() => onHover(parts)}
      onFocus={() => onHover(parts)}
      aria-pressed={state.isStart || state.isEnd}
    >
      {parts.day}
    </Button>
  )
}

/** Props for the month header row with prev/next navigation buttons. */
interface MonthHeaderProps {
  visibleYear: number
  visibleMonth: number
  onPrev: () => void
  onNext: () => void
  testid: string
}

/** Renders the visible-month label flanked by previous/next month buttons. */
const MonthHeader: FC<MonthHeaderProps> = ({ visibleYear, visibleMonth, onPrev, onNext, testid }) => {
  const onHeaderKey = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      onNext()
    }
  }
  return (
    <div className={styles.header} onKeyDown={onHeaderKey}>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className={styles.navButton}
        onClick={onPrev}
        aria-label='Previous month'
        data-testid={`${testid}-prev-month`}
      >
        ‹
      </Button>
      <span className={styles.headerLabel} data-testid={`${testid}-label`}>
        {formatMonthHeader(visibleYear, visibleMonth)}
      </span>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className={styles.navButton}
        onClick={onNext}
        aria-label='Next month'
        data-testid={`${testid}-next-month`}
      >
        ›
      </Button>
    </div>
  )
}

/** Renders the static Mo–Su weekday label row above the day grid. */
const WeekdayHeader: FC = () => (
  <div className={styles.weekdays}>
    {WEEKDAY_LABELS.map((label) => (
      <span key={label} className={styles.weekdayLabel}>
        {label}
      </span>
    ))}
  </div>
)

/**
 * CalendarGrid — single-month grid of day buttons with range highlighting
 * (committed range plus a hover preview when only `start` is set). Pure
 * presentation; the parent owns the `start` / `end` / `hover` state and
 * the visible-month pointer. Selection logic lives in `<DateRangeField>`.
 */
export const CalendarGrid: FC<CalendarGridProps> = ({
  visibleYear,
  visibleMonth,
  start,
  end,
  hover,
  onMonthChange,
  onPick,
  onHover,
  'data-testid': testid,
}) => {
  const todayParts = today()
  const preview = previewBounds(start, end, hover)
  const slots = buildSlots(visibleYear, visibleMonth)
  const onPrev = (): void => {
    const next = shiftMonth(visibleYear, visibleMonth, -1)
    onMonthChange(next.year, next.month)
  }
  const onNext = (): void => {
    const next = shiftMonth(visibleYear, visibleMonth, 1)
    onMonthChange(next.year, next.month)
  }
  return (
    <div className={styles.month} data-testid={testid}>
      <MonthHeader
        visibleYear={visibleYear}
        visibleMonth={visibleMonth}
        onPrev={onPrev}
        onNext={onNext}
        testid={testid}
      />
      <WeekdayHeader />
      <div
        className={styles.grid}
        onMouseLeave={() => onHover(null)}
        role='grid'
        aria-label={formatMonthHeader(visibleYear, visibleMonth)}
      >
        {slots.map((parts, idx) => (
          <DayCell
            key={parts === null ? `pad-${idx}` : `${parts.year}-${parts.month}-${parts.day}`}
            parts={parts}
            start={start}
            end={end}
            preview={preview}
            todayParts={todayParts}
            onPick={onPick}
            onHover={onHover}
            testid={testid}
          />
        ))}
      </div>
    </div>
  )
}
