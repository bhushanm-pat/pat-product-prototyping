import type { FC } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './DistributionBar.module.css'

/** Visual tone kept for backward compatibility; the histogram ignores it
 *  and paints every inactive bar with the neutral fill token, leaving the
 *  accent only for the active column. */
export type DistributionSegmentTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

/** One slice of the distribution. */
export interface DistributionSegment {
  id: string
  value: number
  label?: string
  tone?: DistributionSegmentTone
}

/** Props for the DistributionBar primitive. */
export interface DistributionBarProps {
  segments: readonly DistributionSegment[]
  total?: number
  activeId?: string
  onSelect?: (id: string) => void
  title?: string
  hideValueLabels?: boolean

  'data-testid': string
  'aria-label'?: string
}

/** Treats non-finite or negative inputs as zero for safe weighting. */
function clamp(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0
  return n
}

/**
 * DistributionBar — histogram of weighted segments with a balance readout.
 * Click a column (or its axis label) to emit `onSelect(id)`. The active
 * column gets accent fill + underline; others stay neutral. The header's
 * sum readout shows `N.NN% · balanced` or a signed delta when off.
 */
export const DistributionBar: FC<DistributionBarProps> = ({
  segments,
  total = 100,
  activeId,
  onSelect,
  title = 'Win probability distribution',
  hideValueLabels = false,
  'data-testid': testid,
  'aria-label': ariaLabel,
}) => {
  const values = segments.map((s) => clamp(s.value))
  const sum = values.reduce((a, b) => a + b, 0)
  const empty = sum === 0
  return (
    <div className={styles.bar} data-testid={testid} role='img' aria-label={ariaLabel}>
      <Head title={title} sum={sum} total={total} testid={testid} />
      {empty ? (
        <div className={styles.emptyPlaceholder} data-testid={`${testid}-empty`} />
      ) : (
        <Chart
          segments={segments}
          values={values}
          activeId={activeId}
          onSelect={onSelect}
          hideValueLabels={hideValueLabels}
          testid={testid}
        />
      )}
    </div>
  )
}

/** Props for the histogram header showing the title and sum readout. */
interface HeadProps {
  title: string
  sum: number
  total: number
  testid: string
}

/** Renders the title plus a balanced/off sum readout above the chart. */
const Head: FC<HeadProps> = ({ title, sum, total, testid }) => {
  const delta = sum - total
  const balanced = Math.abs(delta) < 0.01
  const cls = [styles.sum]
  cls.push(balanced ? styles.sumOk : styles.sumOff)
  const text = balanced
    ? `${sum.toFixed(2)}% · balanced`
    : `${sum.toFixed(2)}% · ${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(2)}`
  return (
    <div className={styles.head}>
      <span className={styles.title}>{title}</span>
      <div className={styles.sumWrap}>
        <span className={styles.sumLabel}>Sum</span>
        <span className={cls.join(' ')} data-testid={`${testid}-sum`}>
          {text}
        </span>
      </div>
    </div>
  )
}

/** Props for the column-and-axis chart body of the distribution bar. */
interface ChartProps {
  segments: readonly DistributionSegment[]
  values: readonly number[]
  activeId: string | undefined
  onSelect: ((id: string) => void) | undefined
  hideValueLabels: boolean
  testid: string
}

/** Renders the histogram columns plus the clickable axis label row. */
const Chart: FC<ChartProps> = ({ segments, values, activeId, onSelect, hideValueLabels, testid }) => {
  const max = Math.max(...values, 1)
  return (
    <>
      <div className={styles.chart} role='group'>
        {segments.map((seg, i) => (
          <Column
            key={seg.id}
            seg={seg}
            value={values[i] ?? 0}
            max={max}
            activeId={activeId}
            onSelect={onSelect}
            hideValueLabels={hideValueLabels}
            testid={testid}
          />
        ))}
      </div>
      <div className={styles.axis}>
        {segments.map((seg) => {
          const isActive = activeId !== undefined && seg.id === activeId
          return (
            <Button
              key={seg.id}
              variant='ghost'
              size='bare'
              className={cx(styles.axisItem, isActive && styles.axisItemActive)}
              onClick={() => onSelect?.(seg.id)}
              data-testid={`${testid}-axis-${seg.id}`}
            >
              {seg.label ?? seg.id}
            </Button>
          )
        })}
      </div>
    </>
  )
}

/** Props for one clickable bar column in the distribution chart. */
interface ColumnProps {
  seg: DistributionSegment
  value: number
  max: number
  activeId: string | undefined
  onSelect: ((id: string) => void) | undefined
  hideValueLabels: boolean
  testid: string
}

/** Renders one segment column scaled to the chart's max value. */
const Column: FC<ColumnProps> = ({ seg, value, max, activeId, onSelect, hideValueLabels, testid }) => {
  const isActive = activeId !== undefined && seg.id === activeId
  const h = `${Math.max(2, (value / max) * 100)}%`
  const title =
    seg.label !== undefined && seg.label.length > 0 ? `${seg.label} · ${value.toFixed(2)}` : value.toFixed(2)
  return (
    <Button
      variant='ghost'
      size='bare'
      className={cx(styles.col, isActive && styles.colActive)}
      onClick={() => onSelect?.(seg.id)}
      title={title}
      aria-pressed={isActive}
      data-testid={`${testid}-segment-${seg.id}`}
    >
      {!hideValueLabels && <span className={styles.colVal}>{value.toFixed(1)}</span>}
      <span className={styles.colFill} style={{ height: h }} data-testid={`${testid}-fill-${seg.id}`} />
    </Button>
  )
}
