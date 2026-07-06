import type { ReactNode } from 'react'
import { formatListSubtitle } from '@/backoffice/retool/shared/list/formatListSubtitle'
import {
  ListResultsTable,
  type ListResultsTableProps,
} from '@/backoffice/retool/shared/list/ListResultsTable/ListResultsTable'
import { ListSearchBar } from '@/backoffice/retool/shared/list/ListSearchBar/ListSearchBar'
import { ListShell } from '@/backoffice/retool/shared/list/ListShell/ListShell'
import type { ListColumn, RowAction, RowCopyAction, SortState } from '@/backoffice/retool/shared/list/types'
import type { UseListQueryResult } from '@/backoffice/retool/shared/list/useListQuery'

/**
 * Minimum bridge contract every list-page bridge already returns. Promoting
 * the structural type here lets the chrome stay generic over the loaded row
 * `TRow` without each list re-declaring the contract by hand. Optional
 * fields (`fireAdd`) are only consumed when the corresponding chrome prop
 * (`addLabel`) is set, so read-only lists can omit them.
 */
export interface ListBridgeContract<TRow> {
  rows: readonly TRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  prepareRowAction?: (row: TRow) => void
  fireAdd?: () => void
}

/**
 * Props for the canonical 2026 list chrome. Replaces the ~50-line
 * `<ListShell> + <ListSearchBar> + <ListResultsTable>`
 * scaffolding every gaming-features list rebuilt by hand. Parallels
 * `EditorChrome` for editors.
 *
 * Slot model:
 *   - `filtersForm` — the rendered FiltersForm element (kept feature-local
 *                     since each list's filter set is bespoke).
 *   - `rowActions`  — explicit row actions (typically `useEditRowActions(...)`
 *                     output). Read-only lists omit it.
 *   - `copyAction`  — optional copy icon + field selector.
 *   - `addLabel`    — when set AND `bridge.fireAdd` exists, the chrome renders
 *                     a primary `+ Add` button. Omit for read-only lists.
 *   - `addDisabled` — gates the Add button (e.g. Jackpot's `!canEdit`).
 *
 * The FC stays responsible for `Retool.useComponentSettings(...)` (the
 * literal-name lint rule forbids inlining it inside the chrome) and for
 * building any list-specific effects, custom row actions, or filter-form
 * dependencies.
 */
export interface ListChromeProps<TFilters extends object, TRow> {
  /** Root testid for the surface — drives every nested testid. */
  testId: string
  title: ReactNode
  list: UseListQueryResult<TFilters>
  bridge: ListBridgeContract<TRow>
  filtersForm: ReactNode
  columns: readonly ListColumn<TRow>[]
  rowKey: (row: TRow) => string
  emptyMessage: string
  /** Add-button label. Omit to suppress the primary action entirely. */
  addLabel?: string
  /** Disables the Add button (e.g. role-gated or feature-flag-gated lists). */
  addDisabled?: boolean
  /** Per-row action icons (Edit pencil, View details, etc.). */
  rowActions?: readonly RowAction<TRow>[]
  /** Copy-icon column wired to a host clipboard callback. */
  copyAction?: RowCopyAction<TRow>
}

/**
 * Canonical 2026 list chrome.
 *
 * Composes ListShell + ListSearchBar + ListResultsTable
 * into the single primitive every list view assembled by hand. Driven by a
 * structural `bridge` contract every list's `useXxxBridge(list)` hook
 * already satisfies — pass the bridge through unchanged.
 */
export const ListChrome = <TFilters extends object, TRow>({
  testId,
  title,
  list,
  bridge,
  filtersForm,
  columns,
  rowKey,
  emptyMessage,
  addLabel,
  addDisabled,
  rowActions,
  copyAction,
}: ListChromeProps<TFilters, TRow>): ReactNode => (
  <ListShell
    title={title}
    subtitle={formatListSubtitle(bridge.totalCount, bridge.isFetching)}
    data-testid={testId}
    onRefresh={list.refresh}
    refreshing={bridge.isFetching}
    errorMessage={bridge.errorMessage}
    primaryAction={resolvePrimaryAction({
      testId,
      addLabel,
      addDisabled,
      fireAdd: bridge.fireAdd,
    })}
  >
    <ListSearchBar
      onSearch={list.applyFilters}
      onClear={list.resetFilters}
      busy={bridge.isFetching}
      data-testid={`${testId}-search-bar`}
    >
      {filtersForm}
    </ListSearchBar>
    <ChromeResultsTable
      testId={testId}
      list={list}
      bridge={bridge}
      columns={columns}
      rowKey={rowKey}
      rowActions={rowActions}
      copyAction={copyAction}
      emptyMessage={emptyMessage}
    />
  </ListShell>
)

/** Build the ListShell `primaryAction` from optional chrome props. Returns
 *  `undefined` when `addLabel` is unset OR the bridge does not expose
 *  `fireAdd` — both are required for the button to make sense. */
function resolvePrimaryAction(input: {
  testId: string
  addLabel: string | undefined
  addDisabled: boolean | undefined
  fireAdd: (() => void) | undefined
}): { label: string; testid: string; onClick: () => void; disabled: boolean } | undefined {
  if (input.addLabel === undefined) return undefined
  if (input.fireAdd === undefined) return undefined
  return {
    label: input.addLabel,
    testid: `${input.testId}-add`,
    onClick: input.fireAdd,
    disabled: input.addDisabled === true,
  }
}

/** Inner ListResultsTable wrapper. Split out to keep the parent ListChrome
 *  body under the per-function line cap and to keep the generic plumbing
 *  for `TRow` localised. */
const ChromeResultsTable = <TFilters extends object, TRow>(props: {
  testId: string
  list: UseListQueryResult<TFilters>
  bridge: ListBridgeContract<TRow>
  columns: readonly ListColumn<TRow>[]
  rowKey: (row: TRow) => string
  rowActions: readonly RowAction<TRow>[] | undefined
  copyAction: RowCopyAction<TRow> | undefined
  emptyMessage: string
}): ReactNode => {
  const tableProps: ListResultsTableProps<TRow> = {
    'data-testid': `${props.testId}-table`,
    columns: props.columns,
    rows: props.bridge.rows,
    rowKey: props.rowKey,
    onRowActionPin: props.bridge.prepareRowAction,
    sort: props.list.sort as SortState,
    onSortChange: props.list.toggleSort,
    page: props.list.page,
    pageSize: props.list.pageSize,
    total: props.bridge.totalCount,
    onPageChange: props.list.setPage,
    rowActions: props.rowActions,
    copyAction: props.copyAction,
    loading: props.bridge.isFetching,
    emptyMessage: props.emptyMessage,
  }
  return <ListResultsTable<TRow> {...tableProps} />
}
