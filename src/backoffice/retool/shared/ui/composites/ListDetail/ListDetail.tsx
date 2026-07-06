import { type FC, type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import {
  addListDetailClass,
  canMoveRowDown,
  canMoveRowUp,
  hasRowActions,
  resolveListDetailState,
  resolveRowState,
} from './ListDetail.model'
import styles from './ListDetail.module.css'

/** Render hook for each row in the master list. */
export interface ListDetailRowRender {
  /** Primary label (truncates when narrow). */
  title: ReactNode
  /** Optional supporting text under the title (probability, rank, threshold…). */
  subtitle?: ReactNode
  /** Optional leading slot — sits before the title, e.g. a mono index "01". */
  leading?: ReactNode
  /** Optional trailing slot — sits after the title body and before the
   *  hover actions, e.g. a mono weight "16.7%". */
  trailing?: ReactNode
  /** Mark the row as having validation errors (red border + background). */
  hasError?: boolean
  /** Visually de-emphasize a selectable row that is not configured yet. */
  muted?: boolean
  /** Block pointer/keyboard selection on this row. */
  disabled?: boolean
}

/** Props for <ListDetail>. */
export interface ListDetailProps<T> {
  items: readonly T[]
  selectedIndex: number
  onSelect: (index: number) => void
  /** Render the row body (title/subtitle/error flag). Receives the item + its index. */
  renderRow: (item: T, index: number) => ListDetailRowRender
  /** Render the right-hand detail pane for the selected item. */
  renderDetail: (item: T, index: number) => ReactNode
  /** Derive a stable React key per row. Defaults to the row index; provide
   *  when items can be reordered or inserted mid-list to avoid state-sharing. */
  rowKey?: (item: T, index: number) => string | number
  /** Add a blank entry. Hidden if undefined. */
  onAdd?: () => void
  /** Remove the entry at `index`. Hidden if undefined. */
  onRemove?: (index: number) => void
  /** Duplicate the entry at `index`. Hidden if undefined. */
  onDuplicate?: (index: number) => void
  /**
   * Move the entry at `from` to `to`. If provided, up/down buttons appear on each
   * row. Pass `undefined` to disable reordering.
   */
  onMove?: (from: number, to: number) => void
  /** Max entries allowed — add button disabled when reached. */
  maxItems?: number
  /** Min entries required — remove button disabled when at this count. */
  minItems?: number
  /** Title for the master pane header. Defaults to "Items (N)". */
  masterTitle?: string
  /** Copy for the add button. Defaults to "+ Add". */
  addLabel?: string
  /** Copy shown when `items.length === 0`. */
  emptyMessage?: string
  /** Drop the master-pane outer border / padding / background — use when the
   *  list lives inside an `EditorSurface` that owns its own chrome, and only
   *  a right-side divider is wanted between the rail and the detail pane. */
  flushMaster?: boolean
  /** Test-id prefix: rows use `${testid}-row-${i}`, detail uses `${testid}-detail`. */
  'data-testid': string
}

/**
 * ListDetail — shared master-detail pattern. Left pane is a vertical row list
 * with add / remove / reorder / duplicate affordances; right pane renders the
 * selected item's detail form. Used by Prize Table items, Chain Offer map
 * items, Questline quests/milestones, Loyalty levels/events/placements/rtps/
 * encouragements, and any future indexed-entity editor.
 */
export function ListDetail<T>(props: ListDetailProps<T>): ReturnType<FC> {
  const {
    items,
    selectedIndex,
    onSelect,
    renderRow,
    renderDetail,
    rowKey,
    onAdd,
    onRemove,
    onDuplicate,
    onMove,
    maxItems,
    minItems,
    masterTitle,
    addLabel = '+ Add',
    emptyMessage = 'No entries yet.',
    flushMaster = false,
    'data-testid': testid,
  } = props

  const keyFor = rowKey ?? ((_item: T, index: number): string => String(index))

  const { canAddMore, canRemove, hasSelection } = resolveListDetailState({
    itemCount: items.length,
    selectedIndex,
    minItems,
    maxItems,
  })

  const wrappedRemove =
    onRemove !== undefined
      ? (i: number) => {
          if (!canRemove) return
          onRemove(i)
        }
      : undefined

  const rootCls = addListDetailClass(styles.listDetail, [{ enabled: flushMaster, className: styles.listDetailFlush }])

  return (
    <div className={rootCls} data-testid={testid}>
      <MasterPane
        items={items}
        selectedIndex={selectedIndex}
        onSelect={onSelect}
        renderRow={renderRow}
        keyFor={keyFor}
        onAdd={onAdd}
        onRemove={wrappedRemove}
        onRemoveDisabled={!canRemove}
        onDuplicate={onDuplicate}
        onMove={onMove}
        canAddMore={canAddMore}
        masterTitle={masterTitle}
        addLabel={addLabel}
        emptyMessage={emptyMessage}
        flush={flushMaster}
        testid={testid}
      />
      <div className={styles.listDetailDetail} data-testid={`${testid}-detail`} role='tabpanel'>
        {hasSelection ? (
          renderDetail(items[selectedIndex] as T, selectedIndex)
        ) : (
          <div className={styles.listDetailEmpty} data-testid={`${testid}-detail-empty`}>
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  )
}

/** Props for the left master pane listing rows with add/remove actions. */
interface MasterPaneProps<T> {
  items: readonly T[]
  selectedIndex: number
  onSelect: (index: number) => void
  renderRow: (item: T, index: number) => ListDetailRowRender
  keyFor: (item: T, index: number) => string | number
  onAdd?: () => void
  onRemove?: (index: number) => void
  onRemoveDisabled?: boolean
  onDuplicate?: (index: number) => void
  onMove?: (from: number, to: number) => void
  canAddMore: boolean
  masterTitle?: string
  addLabel: string
  emptyMessage: string
  flush: boolean
  testid: string
}

/** Renders the master pane: header, scrollable rows, and footer Add button. */
function MasterPane<T>({
  items,
  selectedIndex,
  onSelect,
  renderRow,
  keyFor,
  onAdd,
  onRemove,
  onRemoveDisabled = false,
  onDuplicate,
  onMove,
  canAddMore,
  masterTitle,
  addLabel,
  emptyMessage,
  flush,
  testid,
}: MasterPaneProps<T>): ReturnType<FC> {
  const masterCls = addListDetailClass(styles.listDetailMaster, [
    { enabled: flush, className: styles.listDetailMasterFlush },
  ])
  return (
    <aside className={masterCls} data-testid={`${testid}-master`}>
      <header className={styles.listDetailMasterHeader}>
        <span className={styles.listDetailMasterTitle}>{masterTitle ?? 'Items'}</span>
        <span className={styles.listDetailMasterCount} data-testid={`${testid}-count`}>
          {String(items.length)}
        </span>
      </header>
      <div className={styles.listDetailMasterRows} role='list'>
        {items.length === 0 ? (
          <div className={styles.listDetailEmpty}>{emptyMessage}</div>
        ) : (
          items.map((item, i) => (
            <MasterRow
              key={keyFor(item, i)}
              item={item}
              index={i}
              isActive={i === selectedIndex}
              onSelect={onSelect}
              renderRow={renderRow}
              onRemove={onRemove}
              onRemoveDisabled={onRemoveDisabled}
              onDuplicate={onDuplicate}
              onMove={onMove}
              totalItems={items.length}
              testid={testid}
            />
          ))
        )}
      </div>
      {onAdd !== undefined && (
        <div className={styles.listDetailMasterFooter}>
          <Button data-testid={`${testid}-add`} variant='secondary' size='sm' disabled={!canAddMore} onClick={onAdd}>
            {addLabel}
          </Button>
        </div>
      )}
    </aside>
  )
}

/** Props for one selectable row inside the master pane. */
interface MasterRowProps<T> {
  item: T
  index: number
  isActive: boolean
  onSelect: (index: number) => void
  renderRow: (item: T, index: number) => ListDetailRowRender
  onRemove?: (index: number) => void
  onRemoveDisabled?: boolean
  onDuplicate?: (index: number) => void
  onMove?: (from: number, to: number) => void
  totalItems: number
  testid: string
}

/** Renders one master-pane row with title/subtitle, sides, and row actions. */
function MasterRow<T>({
  item,
  index,
  isActive,
  onSelect,
  renderRow,
  onRemove,
  onRemoveDisabled = false,
  onDuplicate,
  onMove,
  totalItems,
  testid,
}: MasterRowProps<T>): ReturnType<FC> {
  const r = renderRow(item, index)
  const rowState = resolveRowState({
    isActive,
    hasError: r.hasError,
    muted: r.muted,
    disabled: r.disabled,
    hasLeading: r.leading !== undefined,
    hasTrailing: r.trailing !== undefined,
  })
  const rowCls = addListDetailClass(styles.listDetailRow, [
    { enabled: rowState.isActive, className: styles.listDetailRowActive },
    { enabled: rowState.isMuted, className: styles.listDetailRowMuted },
    { enabled: rowState.hasError, className: styles.listDetailRowError },
    { enabled: rowState.hasSides, className: styles.listDetailRowWithSides },
  ])

  return (
    <div
      className={rowCls}
      role='listitem'
      aria-selected={rowState.isActive}
      aria-disabled={rowState.isDisabled}
      data-muted={rowState.mutedValue}
      data-testid={`${testid}-row-${index}`}
      onClick={() => {
        if (rowState.canSelect) onSelect(index)
      }}
      onKeyDown={(e) => {
        if (!rowState.canSelect) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(index)
        }
      }}
      tabIndex={0}
    >
      {r.leading !== undefined && (
        <span className={styles.listDetailRowLeading} data-testid={`${testid}-row-${index}-leading`}>
          {r.leading}
        </span>
      )}
      <div className={styles.listDetailRowBody}>
        <span className={styles.listDetailRowTitle}>{r.title}</span>
        {r.subtitle !== undefined && <span className={styles.listDetailRowSubtitle}>{r.subtitle}</span>}
      </div>
      {r.trailing !== undefined && (
        <span className={styles.listDetailRowTrailing} data-testid={`${testid}-row-${index}-trailing`}>
          {r.trailing}
        </span>
      )}
      <RowActions
        index={index}
        totalItems={totalItems}
        onRemove={onRemove}
        onRemoveDisabled={onRemoveDisabled}
        onDuplicate={onDuplicate}
        onMove={onMove}
        testid={testid}
      />
    </div>
  )
}

/** Props for the inline action buttons (move/duplicate/remove) on a row. */
interface RowActionsProps {
  index: number
  totalItems: number
  onRemove?: (index: number) => void
  onRemoveDisabled?: boolean
  onDuplicate?: (index: number) => void
  onMove?: (from: number, to: number) => void
  testid: string
}

/** Renders the per-row action cluster — move up/down, duplicate, remove. */
const RowActions: FC<RowActionsProps> = ({
  index,
  totalItems,
  onRemove,
  onRemoveDisabled = false,
  onDuplicate,
  onMove,
  testid,
}) => {
  if (!hasRowActions({ onRemove, onDuplicate, onMove })) return null
  return (
    <div className={styles.listDetailRowActions}>
      {onMove !== undefined && (
        <>
          <Button
            data-testid={`${testid}-row-${index}-up`}
            variant='ghost'
            size='icon'
            disabled={!canMoveRowUp(index)}
            onClick={(e) => {
              e.stopPropagation()
              onMove(index, index - 1)
            }}
            aria-label='Move up'
          >
            ↑
          </Button>
          <Button
            data-testid={`${testid}-row-${index}-down`}
            variant='ghost'
            size='icon'
            disabled={!canMoveRowDown(index, totalItems)}
            onClick={(e) => {
              e.stopPropagation()
              onMove(index, index + 1)
            }}
            aria-label='Move down'
          >
            ↓
          </Button>
        </>
      )}
      {onDuplicate !== undefined && (
        <Button
          data-testid={`${testid}-row-${index}-duplicate`}
          variant='ghost'
          size='icon'
          onClick={(e) => {
            e.stopPropagation()
            onDuplicate(index)
          }}
          aria-label='Duplicate'
        >
          ⎘
        </Button>
      )}
      {onRemove !== undefined && (
        <Button
          data-testid={`${testid}-row-${index}-remove`}
          variant='ghost'
          size='icon'
          disabled={onRemoveDisabled}
          onClick={(e) => {
            e.stopPropagation()
            onRemove(index)
          }}
          aria-label='Remove'
        >
          ✕
        </Button>
      )}
    </div>
  )
}
