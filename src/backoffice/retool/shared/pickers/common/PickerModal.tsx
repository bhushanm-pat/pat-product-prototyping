import { type ReactElement, type ReactNode, type RefObject, useEffect, useMemo, useRef } from 'react'
import { Badge, Button } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'
import { PickerAvailable } from './PickerAvailable'
import { PickerFloatingPanel } from './PickerFloatingPanel'
import { PickerSelected } from './PickerSelected'
import { computeDirtyCounts } from './helpers'
import {
  splitRowsByStaged,
  useDebouncedFetch,
  useGenericPickerState,
  type OverflowStrategy,
  type PickerController,
} from './usePickerState'
import type { BasePickerParams, ColumnDef, PickerBridge, SortDir } from './types'

/** Props for the generic picker modal. */
export interface PickerModalProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> {
  open: boolean
  initial: readonly string[]
  filter: TFilter
  /** Maximum staged selections. Pass `Infinity` for unbounded multi. */
  max: number
  bridge: PickerBridge<TOption, TFilter, TParams>
  initialParams: (filter: TFilter) => TParams
  title: string
  ariaLabel: string
  searchPlaceholder: string
  nounSingular: string
  nounPlural: string
  renderEmptyHint: (query: string) => string
  renderEmptyTitle: (query: string) => string
  columns: readonly ColumnDef<TOption, TCol>[]
  getPrimaryLabel: (option: TOption) => string
  getMetaLine: (option: TOption) => string
  selectedAriaLabel: string
  selectedEmptyLabel: (max: number | undefined) => string
  selectedCapacityLabel?: (max: number) => string
  availableCapacityBanner?: (max: number) => ReactNode
  overflow?: OverflowStrategy
  onApply: (next: string[]) => void
  onCancel: () => void
  anchorRef: RefObject<HTMLElement | null>
  testId: string
}

/**
 * Two-pane modal (Selected / Available) built on top of `useGenericPickerState`.
 * Reset-on-open, hydrate-on-open, and search-button query commit are wired
 * internally. The parent owns `open`; Apply/Cancel delegate back via callbacks.
 */
export function PickerModal<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: PickerModalProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const { open, initial, filter, max, bridge, initialParams, title, overflow, onApply, onCancel, anchorRef, testId } =
    props

  const ctl = useGenericPickerState<TParams, TFilter, TCol>(initial, filter, max, { initialParams, overflow })
  useResetOnOpen(open, initial, filter, max, ctl.reset)
  useHydrateMissingOnOpen(open, initial, filter, bridge)
  useDebouncedFetch(ctl.state.params, open, bridge)

  const dirty = useMemo(() => computeDirtyCounts(initial, ctl.state.staged), [initial, ctl.state.staged])

  return (
    <PickerFloatingPanel
      open={open}
      anchorRef={anchorRef}
      title={title}
      testId={testId}
      onDismiss={onCancel}
      actions={
        <FooterActions
          dirty={dirty}
          onCancel={onCancel}
          onApply={() => onApply([...ctl.state.staged])}
          testId={testId}
        />
      }
    >
      <ModalBody<TOption, TCol, TParams, TFilter> ctl={ctl} {...props} />
    </PickerFloatingPanel>
  )
}

/** Props for the modal body that pairs the selected pane with the available pane. */
interface ModalBodyProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> extends PickerModalProps<TOption, TCol, TParams, TFilter> {
  ctl: PickerController<TParams, TFilter, TCol>
}

/** Renders the selected list and the paginated available list side by side. */
function ModalBody<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: ModalBodyProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const { ctl, bridge, max, overflow, testId } = props
  const { shown, hidden } = useMemo(
    () => splitRowsByStaged(bridge.rows, ctl.state.staged),
    [bridge.rows, ctl.state.staged],
  )
  const hasFiniteMax = Number.isFinite(max)
  // Block-overflow disables the `+` action at capacity so the user can't
  // try to stage an (N+1)th item; replace-overflow swaps silently, so the
  // capacity UI in the Available pane stays off.
  const reportsCapacityToAvailable = hasFiniteMax && overflow !== 'replace'
  const onAdd = (code: string): void => ctl.stage(code, max)
  const onSortChange = (column: TCol, dir: SortDir): void => ctl.setSort(column, dir)
  const onPagerChange = (direction: 'prev' | 'next'): void =>
    ctl.setPage(direction === 'prev' ? ctl.page - 1 : ctl.page + 1, bridge.totalCount)
  return (
    <div className={styles.modalBody} data-testid={`${testId}-body`}>
      <PickerSelected<TOption>
        staged={ctl.state.staged}
        knownByCode={bridge.knownByCode}
        hydratedCodes={bridge.hydratedCodes}
        isHydrating={bridge.isHydrating}
        onRemove={ctl.unstage}
        max={hasFiniteMax ? max : undefined}
        ariaLabel={props.selectedAriaLabel}
        emptyLabel={props.selectedEmptyLabel}
        capacityLabel={props.selectedCapacityLabel}
        getPrimaryLabel={props.getPrimaryLabel}
        getMetaLine={props.getMetaLine}
        testId={testId}
      />
      <PickerAvailable<TOption, TCol, TParams>
        rows={shown}
        hiddenCount={hidden}
        totalCount={bridge.totalCount}
        params={ctl.state.params}
        query={ctl.state.rawQuery}
        appliedQuery={ctl.state.params.q}
        isLoading={bridge.isLoading}
        error={bridge.error}
        pageSizeOptions={ctl.pageSizeOptions}
        columns={props.columns}
        stagedCount={reportsCapacityToAvailable ? ctl.state.staged.length : undefined}
        max={reportsCapacityToAvailable ? max : undefined}
        searchPlaceholder={props.searchPlaceholder}
        ariaLabel={props.ariaLabel}
        nounSingular={props.nounSingular}
        nounPlural={props.nounPlural}
        renderEmptyHint={props.renderEmptyHint}
        renderEmptyTitle={props.renderEmptyTitle}
        capacityBanner={props.availableCapacityBanner}
        onQueryChange={ctl.setQuery}
        onSearch={ctl.commitQuery}
        onSort={onSortChange}
        onAdd={onAdd}
        onPage={onPagerChange}
        onChangeLimit={ctl.setLimit}
        testId={testId}
      />
    </div>
  )
}

/** Props for the modal footer with the dirty badge and Cancel/Apply buttons. */
interface FooterActionsProps {
  dirty: { added: number; removed: number }
  onCancel: () => void
  onApply: () => void
  testId: string
}

/** Modal footer rendering the dirty-count badge plus Cancel and Apply actions. */
function FooterActions(props: FooterActionsProps): ReactElement {
  const { dirty, onCancel, onApply, testId } = props
  const dirtyTotal = dirty.added + dirty.removed
  const dirtyLabel = dirtyTotal === 0 ? 'No changes' : `+${String(dirty.added)} / −${String(dirty.removed)}`
  const dirtyTone = dirtyTotal === 0 ? 'neutral' : 'info'
  return (
    <>
      <span className={styles.footerDirty} data-testid={`${testId}-dirty`}>
        <Badge tone={dirtyTone} size='sm'>
          {dirtyLabel}
        </Badge>
      </span>
      <Button data-testid={`${testId}-cancel`} variant='secondary' onClick={onCancel}>
        Cancel
      </Button>
      <Button data-testid={`${testId}-apply`} variant='primary' onClick={onApply}>
        Apply
      </Button>
    </>
  )
}

/** Reset the picker controller's staged state and filter when the modal opens. */
function useResetOnOpen<TFilter>(
  open: boolean,
  initial: readonly string[],
  filter: TFilter,
  max: number,
  reset: (initial: readonly string[], filter: TFilter, max: number) => void,
): void {
  const latest = useRef({ initial, filter, max })
  useEffect(() => {
    latest.current = { initial, filter, max }
  }, [initial, filter, max])
  useEffect(() => {
    if (open) reset(latest.current.initial, latest.current.filter, latest.current.max)
  }, [open, reset])
}

/** On open, fetch full rows for any initially-selected codes that are not yet known. */
function useHydrateMissingOnOpen<TOption, TFilter, TParams>(
  open: boolean,
  initial: readonly string[],
  filter: TFilter,
  bridge: PickerBridge<TOption, TFilter, TParams>,
): void {
  const latest = useRef({ initial, filter, bridge })
  useEffect(() => {
    latest.current = { initial, filter, bridge }
  }, [initial, filter, bridge])
  useEffect(() => {
    if (!open) return
    const { initial: i, filter: f, bridge: b } = latest.current
    const missing = i.filter((code) => code.length > 0 && !b.knownByCode.has(code) && !b.hydratedCodes.has(code))
    if (missing.length > 0) b.hydrateCodes(missing, f)
    // Hydration is an open-transition side effect; bridge identity churn
    // while open is handled by the live ref above to avoid duplicate fetches.
  }, [open])
}
