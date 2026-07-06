import { type ChangeEvent, type FC, useMemo } from 'react'
import {
  ListFilterRow,
  ListResultsTable,
  ListSearchBar,
  useListQuery,
  type ListColumn,
  type RowAction,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { DateRangeField, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import {
  ACCOUNT_FEATURE_STATUS_OPTIONS,
  ACCOUNT_LOYALTY_STATE_OPTIONS,
  ACCOUNT_QUESTLINE_TYPE_OPTIONS,
  filterAccountFeatureRows,
  INITIAL_ACCOUNT_FEATURE_FILTERS,
  sortAccountFeatureRows,
  type AccountFeatureFilterMode,
  type AccountFeatureFilters,
} from './account-feature-list.model'
import { displayValue } from './helpers'
import type { FeatureRow } from './types'

type IndexedFeatureRow = FeatureRow & { __rowIndex: number }

/** Setter shape used by account feature filter rows. */
type AccountFeatureFilterSetter = <K extends keyof AccountFeatureFilters>(
  key: K,
  value: AccountFeatureFilters[K],
) => void

/** Props for rendering an account-scoped array with shared list chrome. */
interface AccountFeatureListProps {
  testId: string
  rows: readonly FeatureRow[]
  columns: readonly string[]
  emptyText: string
  filterMode?: AccountFeatureFilterMode
  rowActions?: readonly RowAction<FeatureRow>[]
  actionColumn?: (row: FeatureRow) => JSX.Element
}

/** Wrap filter edits so client-side narrowing never keeps a stale page offset. */
function setFilterAndResetPage(list: UseListQueryResult<AccountFeatureFilters>): AccountFeatureFilterSetter {
  return (key, value) => {
    list.setFilter(key, value)
    list.setPage(0)
  }
}

/** AccountFeatureList gives account-scoped feature arrays the shared list UX. */
export const AccountFeatureList: FC<AccountFeatureListProps> = ({
  testId,
  rows,
  columns,
  emptyText,
  filterMode,
  rowActions,
  actionColumn,
}) => {
  const list = useListQuery<AccountFeatureFilters>({
    initialFilters: INITIAL_ACCOUNT_FEATURE_FILTERS,
    initialPageSize: 10,
  })
  const rowModels = useMemo<readonly IndexedFeatureRow[]>(
    () => rows.map((row, index) => ({ ...row, __rowIndex: index })),
    [rows],
  )
  const filtered = useMemo(
    () => filterAccountFeatureRows(rowModels, list.filters, filterMode),
    [filterMode, list.filters, rowModels],
  )
  const sorted = useMemo(
    () => sortAccountFeatureRows(filtered, list.sort.column, list.sort.dir),
    [filtered, list.sort.column, list.sort.dir],
  )
  const pagedRows = useMemo(() => {
    const start = list.page * list.pageSize
    return sorted.slice(start, start + list.pageSize)
  }, [list.page, list.pageSize, sorted])
  const tableColumns = useMemo(
    () => [
      ...columns.map((column) => buildColumn(column)),
      ...(actionColumn === undefined
        ? []
        : [
            {
              key: '__actions',
              header: 'Actions',
              sortable: false,
              render: actionColumn,
            } satisfies ListColumn<FeatureRow>,
          ]),
    ],
    [actionColumn, columns],
  )
  return (
    <EditorSection
      title='Current account records'
      subtitle='Search and review rows already loaded for this account.'
      bodyFlush
      data-testid={`${testId}-list`}
    >
      {filterMode !== undefined && (
        <ListSearchBar onSearch={list.applyFilters} onClear={list.resetFilters} data-testid={`${testId}-search-bar`}>
          <AccountFeatureFilterRow
            mode={filterMode}
            filters={list.filters}
            setFilter={setFilterAndResetPage(list)}
            testId={testId}
          />
        </ListSearchBar>
      )}
      <ListResultsTable<IndexedFeatureRow>
        data-testid={testId}
        columns={tableColumns}
        rows={pagedRows}
        rowKey={(row) => row.__rowIndex}
        sort={list.sort}
        onSortChange={list.toggleSort}
        page={list.page}
        pageSize={list.pageSize}
        total={sorted.length}
        onPageChange={list.setPage}
        rowActions={rowActions}
        emptyMessage={emptyText}
      />
    </EditorSection>
  )
}

/** Props shared by the account feature filter row renderers. */
interface AccountFeatureFilterRowProps {
  mode: AccountFeatureFilterMode
  filters: AccountFeatureFilters
  setFilter: <K extends keyof AccountFeatureFilters>(key: K, value: AccountFeatureFilters[K]) => void
  testId: string
}

/** Dispatch to the filter row that matches the account feature section. */
const AccountFeatureFilterRow: FC<AccountFeatureFilterRowProps> = (props) => {
  if (props.mode === 'loyalty') return <LoyaltyFilterRow {...props} />
  if (props.mode === 'xpVariant') return <XpVariantFilterRow {...props} />
  return <FeatureInstanceFilterRow {...props} />
}

/** Loyalty assigned-system filters: system search and current state. */
const LoyaltyFilterRow: FC<AccountFeatureFilterRowProps> = ({ filters, setFilter, testId }) => {
  const onText =
    (key: keyof AccountFeatureFilters) =>
    (event: ChangeEvent<HTMLInputElement>): void =>
      setFilter(key, event.target.value)
  const onSelect =
    (key: keyof AccountFeatureFilters) =>
    (event: ChangeEvent<HTMLSelectElement>): void =>
      setFilter(key, event.target.value)

  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${testId}-search`}
        label='System'
        value={filters.search}
        onChange={onText('search')}
        placeholder='System name or code'
      />
      <InlineSelectField
        data-testid={`${testId}-state`}
        label='State'
        value={filters.stateFilter}
        onChange={onSelect('stateFilter')}
        options={ACCOUNT_LOYALTY_STATE_OPTIONS}
        placeholder='All'
      />
    </ListFilterRow>
  )
}

/** XP balance filters: variant name/code search. */
const XpVariantFilterRow: FC<AccountFeatureFilterRowProps> = ({ filters, setFilter, testId }) => {
  const onText =
    (key: keyof AccountFeatureFilters) =>
    (event: ChangeEvent<HTMLInputElement>): void =>
      setFilter(key, event.target.value)

  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${testId}-search`}
        label='Variant'
        value={filters.search}
        onChange={onText('search')}
        placeholder='Variant name or code'
      />
    </ListFilterRow>
  )
}

/** Random reward, chain offer, and questline instance filters. */
const FeatureInstanceFilterRow: FC<AccountFeatureFilterRowProps> = ({ mode, filters, setFilter, testId }) => {
  const onText =
    (key: keyof AccountFeatureFilters) =>
    (event: ChangeEvent<HTMLInputElement>): void =>
      setFilter(key, event.target.value)
  const onSelect =
    (key: keyof AccountFeatureFilters) =>
    (event: ChangeEvent<HTMLSelectElement>): void =>
      setFilter(key, event.target.value)

  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${testId}-template-id`}
        label='Template ID'
        value={filters.templateId}
        onChange={onText('templateId')}
        placeholder='Template numeric id'
        inputMode='numeric'
        pattern='^[0-9]+$'
      />
      <InlineInputField
        data-testid={`${testId}-template-name`}
        label='Template name'
        value={filters.templateName}
        onChange={onText('templateName')}
        placeholder='Prefix match'
      />
      <InlineSelectField
        data-testid={`${testId}-status`}
        label='Status'
        value={filters.status}
        onChange={onSelect('status')}
        options={ACCOUNT_FEATURE_STATUS_OPTIONS}
        placeholder='All'
      />
      {mode === 'questline' && (
        <InlineSelectField
          data-testid={`${testId}-type`}
          label='Type'
          value={filters.type}
          onChange={onSelect('type')}
          options={ACCOUNT_QUESTLINE_TYPE_OPTIONS}
          placeholder='All'
        />
      )}
      <DateRangeField
        data-testid={`${testId}-created`}
        label='Created'
        startValue={filters.startDate}
        endValue={filters.endDate}
        onStartChange={(next) => setFilter('startDate', next)}
        onEndChange={(next) => setFilter('endDate', next)}
      />
      <InlineInputField
        data-testid={`${testId}-offer-code`}
        label='Offer code'
        value={filters.offerCode}
        onChange={onText('offerCode')}
        placeholder='Paste purchase offer code'
      />
    </ListFilterRow>
  )
}

/** Build a generic sortable column over prod-shaped Retool SQL row keys. */
function buildColumn(key: string): ListColumn<FeatureRow> {
  return {
    key,
    header: key,
    sortable: true,
    render: (row) => displayValue(row[key]),
  }
}
