import { type ReactElement, type ReactNode } from 'react'
import { formatInt } from '@/backoffice/retool/shared/pagination'
import { Banner, Button, EmptyState, Input } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'
import { finitePickerMax } from './helpers'
import { PickerPager } from './PickerPager'
import { PickerTable } from './PickerTable'
import type { BasePickerParams, ColumnDef, SortDir } from './types'

/** Props for the generic Available (right) pane. */
export interface PickerAvailableProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
> {
  rows: readonly TOption[]
  hiddenCount: number
  totalCount: number
  params: TParams
  query: string
  appliedQuery: string
  isLoading: boolean
  error: string | null
  pageSizeOptions: readonly number[]
  columns: readonly ColumnDef<TOption, TCol>[]
  stagedCount?: number
  max?: number
  searchPlaceholder: string
  ariaLabel: string
  nounSingular: string
  nounPlural: string
  renderEmptyHint: (query: string) => string
  renderEmptyTitle: (query: string) => string
  /** Rendered above the table when capacity is reached. */
  capacityBanner?: (max: number) => ReactNode
  onQueryChange: (q: string) => void
  onSearch: () => void
  onSort: (column: TCol, dir: SortDir) => void
  onAdd: (code: string) => void
  onPage: (direction: 'prev' | 'next') => void
  onChangeLimit: (limit: number) => void
  testId: string
}

/**
 * Right pane of a picker modal. Available-toolbar (search + total badge), optional
 * capacity banner, tri-state body (error → `Banner`, empty → `EmptyState`,
 * otherwise → `PickerTable`), hidden-rows note, footer `PickerPager`.
 */
export function PickerAvailable<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
>(props: PickerAvailableProps<TOption, TCol, TParams>): ReactElement {
  const { stagedCount, max, capacityBanner, testId } = props
  const finiteMax = finitePickerMax(max)
  const atCapacity = stagedCount !== undefined && finiteMax !== null && stagedCount >= finiteMax
  return (
    <section className={styles.availablePane} aria-label={props.ariaLabel} data-testid={`${testId}-available`}>
      <AvailableToolbar
        query={props.query}
        totalCount={props.totalCount}
        nounSingular={props.nounSingular}
        nounPlural={props.nounPlural}
        placeholder={props.searchPlaceholder}
        ariaLabel={props.ariaLabel}
        onQueryChange={props.onQueryChange}
        onSearch={props.onSearch}
        testId={testId}
      />
      {atCapacity && capacityBanner !== undefined && finiteMax !== null ? capacityBanner(finiteMax) : null}
      <div className={styles.availableScrollRegion}>
        {renderBody<TOption, TCol, TParams>({
          rows: props.rows,
          columns: props.columns,
          query: props.appliedQuery,
          isLoading: props.isLoading,
          error: props.error,
          totalCount: props.totalCount,
          params: props.params,
          atCapacity,
          renderEmptyHint: props.renderEmptyHint,
          renderEmptyTitle: props.renderEmptyTitle,
          nounPlural: props.nounPlural,
          onSort: props.onSort,
          onAdd: props.onAdd,
          testId,
        })}
      </div>
      <HiddenNote hiddenCount={props.hiddenCount} testId={testId} />
      <PickerPager
        offset={props.params.offset}
        limit={props.params.limit}
        rowsOnPage={props.rows.length + props.hiddenCount}
        totalCount={props.totalCount}
        pageSizeOptions={props.pageSizeOptions}
        onPrev={() => props.onPage('prev')}
        onNext={() => props.onPage('next')}
        onChangeLimit={props.onChangeLimit}
        testId={testId}
      />
    </section>
  )
}

/** Props for the available-list note that explains hidden already-selected rows. */
interface HiddenNoteProps {
  hiddenCount: number
  testId: string
}

/** Inline note shown when the current page hides rows already in the selected stage. */
function HiddenNote({ hiddenCount, testId }: HiddenNoteProps): ReactElement | null {
  if (hiddenCount <= 0) return null
  return (
    <p className={styles.hiddenNote} data-testid={`${testId}-hidden-note`}>
      {hiddenCount === 1
        ? '1 row on this page hidden — already selected.'
        : `${String(hiddenCount)} rows on this page hidden — already selected.`}
    </p>
  )
}

/** Props for the search-and-count toolbar above the available list. */
interface AvailableToolbarProps {
  query: string
  totalCount: number
  nounSingular: string
  nounPlural: string
  placeholder: string
  ariaLabel: string
  onQueryChange: (q: string) => void
  onSearch: () => void
  testId: string
}

/** Search input plus result-count label rendered above the available rows. */
function AvailableToolbar(props: AvailableToolbarProps): ReactElement {
  const { query, totalCount, nounSingular, nounPlural, placeholder, ariaLabel, onQueryChange, onSearch, testId } = props
  const countLabel = formatCountLabel(totalCount, nounSingular, nounPlural)
  return (
    <div className={styles.availableToolbar}>
      <span className={styles.availableSearch}>
        <Input
          data-testid={`${testId}-search`}
          className={styles.availableSearchInput}
          type='search'
          value={query}
          placeholder={placeholder}
          aria-label={ariaLabel}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSearch()
          }}
        />
        <Button
          data-testid={`${testId}-search-button`}
          className={styles.availableSearchButton}
          variant='primary'
          size='icon'
          aria-label={`Search ${nounPlural}`}
          title='Search'
          onClick={onSearch}
        >
          <SearchLensIcon />
        </Button>
      </span>
      <span className={styles.availableCount} data-testid={`${testId}-available-count`}>
        {countLabel}
      </span>
    </div>
  )
}

/** Inline lens glyph for the picker search action. */
function SearchLensIcon(): ReactElement {
  return (
    <svg
      width='14'
      height='14'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      focusable='false'
    >
      <circle cx='11' cy='11' r='7' />
      <path d='m20 20-3.5-3.5' />
    </svg>
  )
}

/** Format a "N items" count label, pluralising and singularising as needed. */
function formatCountLabel(totalCount: number, nounSingular: string, nounPlural: string): string {
  if (totalCount === 0) return `No ${nounPlural}`
  if (totalCount === 1) return `1 ${nounSingular}`
  return `${formatInt(totalCount)} ${nounPlural}`
}

/** Arguments for rendering the available-list body region (table, empty, error). */
interface BodyArgs<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
> {
  rows: readonly TOption[]
  columns: readonly ColumnDef<TOption, TCol>[]
  query: string
  isLoading: boolean
  error: string | null
  totalCount: number
  params: TParams
  atCapacity: boolean
  renderEmptyHint: (q: string) => string
  renderEmptyTitle: (q: string) => string
  nounPlural: string
  onSort: (column: TCol, dir: SortDir) => void
  onAdd: (code: string) => void
  testId: string
}

/** Render the available list's body — error banner, empty state, or paginated table. */
function renderBody<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
>(args: BodyArgs<TOption, TCol, TParams>): ReactElement {
  const {
    rows,
    columns,
    query,
    isLoading,
    error,
    totalCount,
    params,
    atCapacity,
    renderEmptyHint,
    renderEmptyTitle,
    nounPlural,
    onSort,
    onAdd,
    testId,
  } = args
  const hasError = error !== null && error.length > 0
  if (hasError) {
    return (
      <Banner tone='error' data-testid={`${testId}-error`}>
        Failed to load {nounPlural} — {error}
      </Banner>
    )
  }
  if (!isLoading && rows.length === 0 && totalCount === 0) {
    return (
      <div className={styles.emptyState} data-testid={`${testId}-empty`}>
        <div className={styles.emptyStateTitle}>{renderEmptyTitle(query)}</div>
        <EmptyState>{renderEmptyHint(query)}</EmptyState>
      </div>
    )
  }
  return (
    <PickerTable<TOption, TCol>
      rows={rows}
      columns={columns}
      query={query}
      sortBy={params.sortBy}
      sortDir={params.sortDir}
      isLoading={isLoading}
      atCapacity={atCapacity}
      onSort={onSort}
      onAdd={onAdd}
      testId={testId}
    />
  )
}
