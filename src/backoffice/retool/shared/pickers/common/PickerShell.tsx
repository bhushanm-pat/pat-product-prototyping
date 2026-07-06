import { useCallback, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Button, cx } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'
import { PickerModal } from './PickerModal'
import type { BasePickerParams, ColumnDef, PickerBridge } from './types'

/** Props common to every PickerShell mode. Picker copy + bridge wiring. */
export interface PickerShellBaseProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> {
  filter: TFilter
  bridge: PickerBridge<TOption, TFilter, TParams>
  initialParams: (filter: TFilter) => TParams
  title: string
  columns: readonly ColumnDef<TOption, TCol>[]
  getPrimaryLabel: (option: TOption) => string
  getMetaLine: (option: TOption) => string
  nounSingular: string
  nounPlural: string
  searchPlaceholder: string
  renderEmptyHint: (query: string) => string
  renderEmptyTitle: (query: string) => string
  availableAriaLabel: string
  selectedAriaLabel: string
  selectedEmptyLabel: (max: number | undefined) => string
  selectedCapacityLabel?: (max: number) => string
  availableCapacityBanner?: (max: number) => ReactNode
  /** Renders the trigger button label given staged codes + the known map. */
  summarise: (selected: readonly string[], knownByCode: ReadonlyMap<string, TOption>) => string
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

/** Single-select mode — max = 1, replaces existing selection on stage. */
export interface PickerShellSingleProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> extends PickerShellBaseProps<TOption, TCol, TParams, TFilter> {
  mode: 'single'
  value: string
  onChange: (next: string) => void
}

/** Multi-select mode — `max` caps staged selections, block-on-overflow. */
export interface PickerShellMultiProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> extends PickerShellBaseProps<TOption, TCol, TParams, TFilter> {
  mode: 'multi'
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
}

/** Public API of the generic picker shell — discriminated by `mode`. */
export type PickerShellProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> = PickerShellSingleProps<TOption, TCol, TParams, TFilter> | PickerShellMultiProps<TOption, TCol, TParams, TFilter>

/**
 * Trigger-and-modal wrapper. Renders a summary button that opens the two-pane
 * `PickerModal` and wires Apply back to the `mode`-appropriate `onChange`
 * shape (string for single, string[] for multi).
 */
export function PickerShell<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: PickerShellProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null)
  const testId = props['data-testid']
  const initial = useInitialCodes<TOption, TCol, TParams, TFilter>(props)
  const max = props.mode === 'single' ? 1 : props.max
  const overflow = props.mode === 'single' ? 'replace' : 'block'
  const disabled = props.disabled === true
  const { open, openModal, closeModal } = usePickerOpen(disabled)
  const onApply = useCallback(
    (next: string[]) => {
      closeModal()
      if (disabled) return
      if (props.mode === 'single') props.onChange(next[0] ?? '')
      else props.onChange(next)
    },
    [closeModal, disabled, props],
  )

  const triggerLabel = useMemo(() => props.summarise(initial, props.bridge.knownByCode), [props, initial])
  const errorActive = props.error !== undefined && props.error.length > 0
  const wrapClass = cx(styles.triggerWrap, open && styles.triggerWrapOpen, errorActive && styles.triggerError)
  return (
    <div ref={rootRef} className={wrapClass} data-testid={testId} data-picker-trigger-wrap aria-invalid={errorActive}>
      <TriggerButton
        testId={testId}
        open={open}
        disabled={disabled}
        triggerLabel={triggerLabel}
        placeholder={placeholderFor(props)}
        onOpen={openModal}
      />
      <PickerModal<TOption, TCol, TParams, TFilter>
        open={open}
        initial={initial}
        filter={props.filter}
        max={max}
        bridge={props.bridge}
        initialParams={props.initialParams}
        title={props.title}
        ariaLabel={props.availableAriaLabel}
        searchPlaceholder={props.searchPlaceholder}
        nounSingular={props.nounSingular}
        nounPlural={props.nounPlural}
        renderEmptyHint={props.renderEmptyHint}
        renderEmptyTitle={props.renderEmptyTitle}
        columns={props.columns}
        getPrimaryLabel={props.getPrimaryLabel}
        getMetaLine={props.getMetaLine}
        selectedAriaLabel={props.selectedAriaLabel}
        selectedEmptyLabel={props.selectedEmptyLabel}
        selectedCapacityLabel={props.selectedCapacityLabel}
        availableCapacityBanner={props.availableCapacityBanner}
        overflow={overflow}
        onApply={onApply}
        onCancel={closeModal}
        anchorRef={rootRef}
        testId={testId}
      />
    </div>
  )
}

/** Owns modal open state and closes immediately when the picker becomes disabled. */
function usePickerOpen(disabled: boolean): {
  open: boolean
  openModal: () => void
  closeModal: () => void
} {
  const [open, setOpen] = useState(false)
  const prevDisabled = useRef(disabled)
  if (prevDisabled.current !== disabled) {
    prevDisabled.current = disabled
    if (disabled && open) setOpen(false)
  }

  const openModal = useCallback(() => {
    if (disabled) return
    setOpen(true)
  }, [disabled])
  const closeModal = useCallback(() => setOpen(false), [])

  return { open, openModal, closeModal }
}

/** Props for the picker shell's trigger button that opens the modal. */
interface TriggerButtonProps {
  testId: string
  open: boolean
  disabled: boolean
  triggerLabel: string
  placeholder: string
  onOpen: () => void
}

/** Compact button that displays the current selection label and opens the modal. */
function TriggerButton(props: TriggerButtonProps): ReactElement {
  const { testId, open, disabled, triggerLabel, placeholder, onOpen } = props
  const isPlaceholder = triggerLabel.length === 0
  const label = isPlaceholder ? placeholder : triggerLabel
  const labelClass = isPlaceholder ? `${styles.triggerLabel} ${styles.triggerPlaceholder}` : styles.triggerLabel
  return (
    <Button
      data-testid={`${testId}-trigger`}
      data-picker-trigger-button
      variant='secondary'
      size='md'
      disabled={disabled}
      aria-haspopup='dialog'
      aria-expanded={open}
      onClick={onOpen}
    >
      <span className={labelClass}>{label}</span>
      <span className={styles.triggerCaret} aria-hidden='true'>
        ▾
      </span>
    </Button>
  )
}

/** Stable readonly array of currently-selected codes for single or multi mode. */
function useInitialCodes<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: PickerShellProps<TOption, TCol, TParams, TFilter>): readonly string[] {
  const mode = props.mode
  const single = props.mode === 'single' ? props.value : ''
  const multi = props.mode === 'multi' ? props.value : undefined
  return useMemo(() => {
    if (mode === 'single') return single.length > 0 ? [single] : []
    return multi !== undefined ? [...multi] : []
  }, [mode, single, multi])
}

/** Resolve the trigger placeholder, falling back to a noun-based default. */
function placeholderFor<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: PickerShellProps<TOption, TCol, TParams, TFilter>): string {
  if (props.placeholder !== undefined && props.placeholder.length > 0) return props.placeholder
  return props.mode === 'single' ? `Select a ${props.nounSingular}…` : `Select ${props.nounPlural}…`
}
