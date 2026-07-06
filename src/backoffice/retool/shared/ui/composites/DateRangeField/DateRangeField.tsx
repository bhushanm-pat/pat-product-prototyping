import {
  type CSSProperties,
  type FC,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { CalendarGrid } from './Calendar'
import {
  type DateParts,
  type VisibleMonth,
  constrainPopoverLeft,
  formatIsoDate,
  formatRangeDisplay,
  initialVisibleMonth,
  nextDateRangeSelection,
  parseIsoDate,
  shiftMonth,
} from './dateRange'
import styles from './DateRangeField.module.css'

/** Props for {@link DateRangeField}. */
export interface DateRangeFieldProps {
  /** Inline left-aligned label (e.g. "Created"). Rendered uppercase. */
  label: ReactNode
  /** ISO `YYYY-MM-DD` lower bound; empty = open-ended start. */
  startValue: string
  /** ISO `YYYY-MM-DD` upper bound; empty = open-ended end. */
  endValue: string
  /** Fires when the user picks a new lower bound (or clears it).
   *  Receives the ISO string ('' = cleared). */
  onStartChange: (next: string) => void
  /** Fires when the user picks a new upper bound (or clears it). */
  onEndChange: (next: string) => void
  /** When true, the trigger button is greyed out and the popover never opens. */
  disabled?: boolean
  /** Root testid. The trigger button gets `<testid>-trigger`,
   *  the popover gets `<testid>-popover`, the clear button
   *  `<testid>-clear`, the calendar grid `<testid>-grid`. */
  'data-testid': string
}

const PLACEHOLDER = 'Any date'
const POPOVER_EDGE_PADDING_PX = 8
const POPOVER_LEFT_VAR = '--date-range-popover-left'

/** Inline style carrying the measured popover offset as a CSS variable. */
type PopoverStyle = CSSProperties & { [POPOVER_LEFT_VAR]?: string }

/** Props for the popover containing the dual-month calendar and footer. */
interface PopoverProps {
  anchorRef: RefObject<HTMLDivElement | null>
  start: DateParts | null
  end: DateParts | null
  onCommitStart: (next: string) => void
  onCommitEnd: (next: string) => void
  onClose: () => void
  testid: string
}

/** Clamps the popover inside the current viewport on both edges:
 *  the right-edge clamp prefers no shift (`<= 0`), the left-edge clamp
 *  nudges the dialog rightward when the field sits flush to the viewport. */
function computePopoverLeft(rootRect: DOMRect, popoverRect: DOMRect): number {
  const viewportWidth =
    document.documentElement.clientWidth > 0 ? document.documentElement.clientWidth : window.innerWidth
  return constrainPopoverLeft(rootRect.left, popoverRect.width, viewportWidth, POPOVER_EDGE_PADDING_PX)
}

/** Positions the popover against its trigger without right-edge clipping. */
function useAnchoredPopoverPosition(anchorRef: RefObject<HTMLDivElement | null>): {
  ref: RefObject<HTMLDivElement | null>
  style: PopoverStyle
} {
  const popoverRef = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(0)
  const updatePosition = useCallback((): void => {
    const anchor = anchorRef.current
    const popover = popoverRef.current
    if (anchor === null || popover === null) return
    const next = computePopoverLeft(anchor.getBoundingClientRect(), popover.getBoundingClientRect())
    setLeft((current) => (current === next ? current : next))
  }, [anchorRef])
  useLayoutEffect(() => {
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [updatePosition])
  const style = useMemo<PopoverStyle>(() => ({ [POPOVER_LEFT_VAR]: `${String(left)}px` }), [left])
  return { ref: popoverRef, style }
}

/** Props for the popover footer with Clear and Done actions. */
interface PopoverFooterProps {
  onClear: () => void
  onClose: () => void
  testid: string
}

/** Renders the Clear / Done action row at the bottom of the popover. */
const PopoverFooter: FC<PopoverFooterProps> = ({ onClear, onClose, testid }) => (
  <div className={styles.footer}>
    <Button type='button' variant='ghost' size='xs' onClick={onClear} data-testid={`${testid}-clear`}>
      Clear
    </Button>
    <Button type='button' variant='secondary' size='xs' onClick={onClose} data-testid={`${testid}-done`}>
      Done
    </Button>
  </div>
)

/** Hook bundling visible-month, hover, pick, and clear state for the popover. */
function usePopoverState(
  start: DateParts | null,
  end: DateParts | null,
  onCommitStart: (next: string) => void,
  onCommitEnd: (next: string) => void,
): {
  visible: VisibleMonth
  setVisible: (v: VisibleMonth) => void
  hover: DateParts | null
  setHover: (h: DateParts | null) => void
  onPick: (picked: DateParts) => void
  onClear: () => void
} {
  const [visible, setVisible] = useState<VisibleMonth>(() => initialVisibleMonth(start, end))
  const [hover, setHover] = useState<DateParts | null>(null)
  const onPick = useCallback(
    (picked: DateParts): void => {
      const next = nextDateRangeSelection(start, end, picked)
      onCommitStart(next.start === null ? '' : formatIsoDate(next.start))
      onCommitEnd(next.end === null ? '' : formatIsoDate(next.end))
    },
    [start, end, onCommitStart, onCommitEnd],
  )
  const onClear = useCallback((): void => {
    onCommitStart('')
    onCommitEnd('')
    setHover(null)
  }, [onCommitStart, onCommitEnd])
  return { visible, setVisible, hover, setHover, onPick, onClear }
}

/** Renders the floating popover with two synced calendar grids and footer. */
const DateRangePopover: FC<PopoverProps> = ({ anchorRef, start, end, onCommitStart, onCommitEnd, onClose, testid }) => {
  const popover = usePopoverState(start, end, onCommitStart, onCommitEnd)
  const position = useAnchoredPopoverPosition(anchorRef)
  const right = shiftMonth(popover.visible.year, popover.visible.month, 1)
  const setLeftMonth = (year: number, month: number): void => popover.setVisible({ year, month })
  const setRightMonth = (year: number, month: number): void => {
    const left = shiftMonth(year, month, -1)
    popover.setVisible({ year: left.year, month: left.month })
  }
  return (
    <div
      ref={position.ref}
      className={styles.popover}
      style={position.style}
      role='dialog'
      aria-label='Pick a date range'
      data-testid={`${testid}-popover`}
    >
      <div className={styles.months}>
        <CalendarGrid
          data-testid={`${testid}-grid-left`}
          visibleYear={popover.visible.year}
          visibleMonth={popover.visible.month}
          start={start}
          end={end}
          hover={popover.hover}
          onMonthChange={setLeftMonth}
          onPick={popover.onPick}
          onHover={popover.setHover}
        />
        <CalendarGrid
          data-testid={`${testid}-grid-right`}
          visibleYear={right.year}
          visibleMonth={right.month}
          start={start}
          end={end}
          hover={popover.hover}
          onMonthChange={setRightMonth}
          onPick={popover.onPick}
          onHover={popover.setHover}
        />
      </div>
      <PopoverFooter onClear={popover.onClear} onClose={onClose} testid={testid} />
    </div>
  )
}

/**
 * DateRangeField — pill-chrome label-in-front trigger that opens a
 * two-month popover calendar with range selection. Empty `startValue` /
 * `endValue` mean "open" on that side; the consuming SQL is responsible
 * for the open-ended branch. ISO `YYYY-MM-DD` at the boundary;
 * formatting / month-grid rendering stay inside the composite.
 */
export const DateRangeField: FC<DateRangeFieldProps> = ({
  label,
  startValue,
  endValue,
  onStartChange,
  onEndChange,
  disabled = false,
  'data-testid': testid,
}) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const start = useMemo(() => parseIsoDate(startValue), [startValue])
  const end = useMemo(() => parseIsoDate(endValue), [endValue])
  const display = useMemo(() => formatRangeDisplay(start, end), [start, end])
  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent): void => {
      const root = containerRef.current
      if (root !== null && !root.contains(e.target as Node)) setOpen(false)
    }
    const onDocKey = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onDocKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onDocKey)
    }
  }, [open])
  const onToggle = (): void => {
    if (disabled) return
    setOpen((prev) => !prev)
  }
  const labelClass = display.length === 0 ? styles.placeholder : styles.value
  return (
    <div
      ref={containerRef}
      className={styles.root}
      role='group'
      aria-label={typeof label === 'string' ? label : undefined}
      data-testid={`${testid}-wrapper`}
    >
      <span className={styles.label} data-testid={`${testid}-label`}>
        {label}
      </span>
      <Button
        type='button'
        variant='ghost'
        size='bare'
        className={styles.trigger}
        onClick={onToggle}
        disabled={disabled}
        aria-haspopup='dialog'
        aria-expanded={open}
        data-testid={`${testid}-trigger`}
      >
        <span className={labelClass}>{display.length === 0 ? PLACEHOLDER : display}</span>
        <span className={styles.icon} aria-hidden='true'>
          ▾
        </span>
      </Button>
      {open && (
        <DateRangePopover
          anchorRef={containerRef}
          start={start}
          end={end}
          onCommitStart={onStartChange}
          onCommitEnd={onEndChange}
          onClose={() => setOpen(false)}
          testid={testid}
        />
      )}
    </div>
  )
}
