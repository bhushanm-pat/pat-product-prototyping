import { type ReactElement, useMemo } from 'react'
import { readString } from '@/backoffice/retool/shared/retool'
import { Badge, Button, cx } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'
import { finitePickerMax, makeAvailabilityOf } from './helpers'
import type { SelectionAvailability } from './types'

/** Props for the generic Selected (left) pane. */
export interface PickerSelectedProps<TOption extends { code: string; isAvailable: boolean }> {
  staged: readonly string[]
  knownByCode: ReadonlyMap<string, TOption>
  hydratedCodes: ReadonlySet<string>
  isHydrating: boolean
  onRemove: (code: string) => void
  /** When `max` is finite, renders `N / max` + the capacity note. */
  max?: number
  /** Header text. Defaults to `Selected`. */
  title?: string
  /** `aria-label` for the pane. */
  ariaLabel: string
  /** Empty-state copy factory — receives `max` so callers can vary wording. */
  emptyLabel: (max: number | undefined) => string
  /** Capacity-reached copy — only rendered when `max` is finite. */
  capacityLabel?: (max: number) => string
  /** Primary label for an option (name/title). */
  getPrimaryLabel: (option: TOption) => string
  /** Subtitle line under the primary label (`"code · extra1 · …"`). */
  getMetaLine: (option: TOption) => string
  /** Badge text when unavailable/unknown. Defaults to `No longer available`. */
  unavailableBadge?: string
  testId: string
}

/** Visual lifecycle of a staged code: catalogued, dropped, never-known, or hydrating. */
type Status = 'available' | 'unavailable' | 'unknown' | 'loading'

/** View-model for one staged row — code plus pre-resolved label, meta, badge, status. */
interface Described {
  code: string
  label: string
  meta: string
  rowClass: string
  badge: string | null
  status: Status
}

const DEFAULT_BADGE = 'No longer available'

/**
 * Left pane of a picker modal — list of staged codes with an × action and a
 * discriminated visual state per code (available / unavailable / unknown /
 * loading). Capacity counter + note appear only when `max` is finite.
 */
export function PickerSelected<TOption extends { code: string; isAvailable: boolean }>(
  props: PickerSelectedProps<TOption>,
): ReactElement {
  const {
    staged,
    knownByCode,
    hydratedCodes,
    isHydrating,
    onRemove,
    max,
    title = 'Selected',
    ariaLabel,
    emptyLabel,
    capacityLabel,
    getPrimaryLabel,
    getMetaLine,
    unavailableBadge = DEFAULT_BADGE,
    testId,
  } = props

  const availabilityOf = useMemo(() => makeAvailabilityOf<TOption>(), [])
  const finiteMax = finitePickerMax(max)
  const hasMax = finiteMax !== null
  const atCapacity = finiteMax !== null && staged.length >= finiteMax

  return (
    <aside
      className={styles.selectedPane}
      aria-label={ariaLabel}
      data-testid={`${testId}-selected`}
      data-at-capacity={atCapacity}
    >
      <header className={styles.selectedHeader}>
        <span>{title}</span>
        <span
          className={cx(styles.selectedCount, atCapacity && styles.selectedCountFull)}
          data-testid={`${testId}-selected-count`}
          aria-label={
            finiteMax !== null
              ? `${String(staged.length)} of ${String(finiteMax)} selected`
              : `${String(staged.length)} selected`
          }
        >
          {finiteMax !== null ? `${String(staged.length)} / ${String(finiteMax)}` : staged.length}
        </span>
      </header>
      <div className={styles.selectedList}>
        {staged.length === 0 ? (
          <p className={styles.selectedEmpty} data-testid={`${testId}-selected-empty`}>
            {emptyLabel(max)}
          </p>
        ) : (
          staged.map((code) =>
            renderSelectedRow({
              described: describe<TOption>(
                availabilityOf(code, knownByCode, hydratedCodes, isHydrating),
                getPrimaryLabel,
                getMetaLine,
                unavailableBadge,
              ),
              onRemove,
              testId,
            }),
          )
        )}
      </div>
      {atCapacity && staged.length > 0 && capacityLabel !== undefined && finiteMax !== null && (
        <p className={styles.selectedCapacityNote} data-testid={`${testId}-selected-capacity-note`}>
          {capacityLabel(finiteMax)}
        </p>
      )}
    </aside>
  )
}

/** Arguments for rendering one staged row in the selected pane. */
interface RowArgs {
  described: Described
  onRemove: (code: string) => void
  testId: string
}

/** Render a single staged row with its label, meta, badge, and remove button. */
function renderSelectedRow(args: RowArgs): ReactElement {
  const { described, onRemove, testId } = args
  const { code, label, meta, rowClass, badge, status } = described
  return (
    <div
      key={code}
      className={cx(styles.selectedRow, rowClass)}
      data-testid={`${testId}-selected-row-${code}`}
      data-status={status}
    >
      <div className={styles.selectedRowContent}>
        <span className={styles.selectedName} data-testid={`${testId}-selected-name-${code}`}>
          {label}
          {badge !== null && (
            <>
              {' '}
              <Badge tone='danger' size='sm' data-testid={`${testId}-selected-badge-${code}`}>
                {badge}
              </Badge>
            </>
          )}
        </span>
        <span className={styles.selectedMeta}>{meta}</span>
      </div>
      <Button
        data-testid={`${testId}-selected-remove-${code}`}
        variant='ghost'
        size='sm'
        aria-label={`Remove ${label}`}
        onClick={() => onRemove(code)}
      >
        ✕
      </Button>
    </div>
  )
}

/** Resolve an availability case into a Described view-model for the selected row. */
function describe<TOption>(
  c: SelectionAvailability<TOption>,
  getPrimaryLabel: (o: TOption) => string,
  getMetaLine: (o: TOption) => string,
  unavailableBadge: string,
): Described {
  switch (c.kind) {
    case 'available':
      return {
        code: readCode(c.option),
        label: getPrimaryLabel(c.option),
        meta: getMetaLine(c.option),
        rowClass: '',
        badge: null,
        status: 'available',
      }
    case 'unavailable':
      return {
        code: readCode(c.option),
        label: getPrimaryLabel(c.option),
        meta: getMetaLine(c.option),
        rowClass: styles.selectedRowUnavailable,
        badge: unavailableBadge,
        status: 'unavailable',
      }
    case 'unknown':
      return {
        code: c.code,
        label: c.code,
        meta: '',
        rowClass: styles.selectedRowUnavailable,
        badge: unavailableBadge,
        status: 'unknown',
      }
    case 'loading':
      return {
        code: c.code,
        label: c.code,
        meta: '',
        rowClass: styles.selectedRowLoading,
        badge: null,
        status: 'loading',
      }
  }
}

/** Read the `code` string off an unknown option, defaulting to '' if missing. */
function readCode<TOption>(option: TOption): string {
  const value = (option as { code?: unknown }).code
  return readString(value)
}
