import type { FC } from 'react'
import styles from './DateTimeInput.module.css'

/** Props for the shared <DateTimeInput> primitive (UTC wall-clock). */
export interface DateTimeInputProps {
  value: string | null
  onChange: (next: string | null) => void
  minuteStep?: number
  min?: string | null
  max?: string | null
  error?: string | null
  disabled?: boolean
  readOnly?: boolean
  'data-testid': string
}

const HTML_DATETIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/

const isoToLocalInput = (iso: string | null | undefined): string => {
  if (iso === null || iso === undefined || iso.length === 0) return ''
  const withoutOffset = iso.replace(/(Z|[+-]\d{2}:?\d{2})$/, '')
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(withoutOffset)
  return match?.[1] ?? ''
}

const localInputToIso = (local: string): string | null => {
  if (local.length === 0) return null
  if (!HTML_DATETIME_LOCAL.test(local)) return null
  const withSeconds = /T\d{2}:\d{2}:\d{2}/.test(local) ? local : `${local}:00`
  return `${withSeconds}Z`
}

/**
 * DateTimeInput — validated datetime picker whose wire shape is a UTC
 * ISO-8601 string (`YYYY-MM-DDTHH:mm:ssZ`). Empty input emits null.
 * Mirrors prod Retool DateTime widget with `minuteStep` defaulting to 15.
 */
export const DateTimeInput: FC<DateTimeInputProps> = ({
  value,
  onChange,
  minuteStep = 15,
  min,
  max,
  error,
  disabled,
  readOnly,
  'data-testid': testid,
}) => (
  <input
    data-testid={testid}
    type='datetime-local'
    className={styles.input}
    value={isoToLocalInput(value)}
    min={min !== undefined && min !== null ? isoToLocalInput(min) : undefined}
    max={max !== undefined && max !== null ? isoToLocalInput(max) : undefined}
    step={minuteStep * 60}
    disabled={disabled}
    readOnly={readOnly}
    aria-invalid={error != null && error.length > 0}
    onChange={(e) => onChange(localInputToIso(e.target.value))}
  />
)
