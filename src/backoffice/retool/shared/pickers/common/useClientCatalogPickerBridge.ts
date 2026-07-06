import { useCallback, useMemo, useState } from 'react'
import type { CatalogBridge } from '@/backoffice/retool/shared/retool'
import type { BasePickerParams, PickerBridge, SortDir } from './types'

/** Options for adapting an already-loaded Retool catalog to PickerBridge. */
export interface ClientCatalogPickerBridgeOptions<
  TRow,
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TFilter,
  TParams extends BasePickerParams<TCol>,
> {
  catalog: CatalogBridge<TRow>
  filter: TFilter
  initialParams: (filter: TFilter) => TParams
  rowToOption: (row: TRow) => TOption
  matchesQuery: (option: TOption, query: string, filter: TFilter) => boolean
  compareOptions: (a: TOption, b: TOption, sortBy: TCol) => number
  isEnabled?: (filter: TFilter) => boolean
}

/** Adapt an in-memory Retool catalog into the generic picker bridge contract. */
export function useClientCatalogPickerBridge<
  TRow,
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TFilter,
  TParams extends BasePickerParams<TCol>,
>(
  options: ClientCatalogPickerBridgeOptions<TRow, TOption, TCol, TFilter, TParams>,
): PickerBridge<TOption, TFilter, TParams> {
  const { catalog, filter, initialParams, rowToOption, matchesQuery, compareOptions, isEnabled = enabled } = options
  const [params, setParamsState] = useState(() => initialParams(filter))
  const [hydratedCodes, setHydratedCodes] = useState<ReadonlySet<string>>(() => new Set())

  const active = isEnabled(filter)
  const allRows = useMemo(() => (active ? catalog.data.map(rowToOption) : []), [active, catalog.data, rowToOption])
  const filteredRows = useMemo(
    () => allRows.filter((row) => matchesQuery(row, params.q, filter)),
    [allRows, filter, matchesQuery, params.q],
  )
  const sortedRows = useMemo(
    () => sortOptions(filteredRows, params.sortBy, params.sortDir, compareOptions),
    [compareOptions, filteredRows, params.sortBy, params.sortDir],
  )
  const rows = useMemo(
    () => sortedRows.slice(params.offset, params.offset + params.limit),
    [params.limit, params.offset, sortedRows],
  )
  const knownByCode = useMemo(() => toKnownMap(allRows), [allRows])

  const setParams = useCallback(
    (next: TParams) => {
      setParamsState(next)
      if (!isEnabled(filter)) return
      if (catalog.error !== null) {
        catalog.retry()
      } else {
        catalog.ensure()
      }
    },
    [catalog, filter, isEnabled],
  )
  const hydrateCodes = useCallback(
    (codes: readonly string[], hydrateFilter: TFilter) => {
      setHydratedCodes((prev) => mergeCodes(prev, codes))
      if (isEnabled(hydrateFilter)) catalog.ensure()
    },
    [catalog, isEnabled],
  )

  return usePickerBridgeValue({
    catalog,
    hydrateCodes,
    hydratedCodes,
    knownByCode,
    rows,
    setParams,
    totalCount: filteredRows.length,
  })
}

/** Inputs for memoising the PickerBridge value returned by the local adapter. */
interface PickerBridgeValueOptions<TOption, TFilter, TParams> {
  catalog: CatalogBridge<unknown>
  rows: readonly TOption[]
  totalCount: number
  knownByCode: ReadonlyMap<string, TOption>
  hydratedCodes: ReadonlySet<string>
  setParams: (next: TParams) => void
  hydrateCodes: (codes: readonly string[], hydrateFilter: TFilter) => void
}

/** Memoise the bridge object so consumers don't see needless identity churn. */
function usePickerBridgeValue<TOption, TFilter, TParams>(
  options: PickerBridgeValueOptions<TOption, TFilter, TParams>,
): PickerBridge<TOption, TFilter, TParams> {
  const { catalog, hydrateCodes, hydratedCodes, knownByCode, rows, setParams, totalCount } = options
  return useMemo(
    () => ({
      rows,
      totalCount,
      isLoading: catalog.isLoading,
      error: catalog.error,
      knownByCode,
      hydratedCodes,
      // Client-side bridges have no separate hydration phase: the catalog is
      // resolved synchronously from in-memory rows. Mirror `isLoading` so
      // consumers don't special-case the two states for local pickers.
      isHydrating: catalog.isLoading,
      setParams,
      hydrateCodes,
      retry: catalog.retry,
    }),
    [
      catalog.error,
      catalog.isLoading,
      catalog.retry,
      hydrateCodes,
      hydratedCodes,
      knownByCode,
      rows,
      setParams,
      totalCount,
    ],
  )
}

/** Default enabled predicate for local catalogs without dependent filters. */
function enabled<TFilter>(_filter: TFilter): boolean {
  return true
}

/** Sort local catalog options with a shared column comparator. */
function sortOptions<TOption, TCol extends string>(
  rows: readonly TOption[],
  sortBy: TCol,
  sortDir: SortDir,
  compareOptions: (a: TOption, b: TOption, sortBy: TCol) => number,
): readonly TOption[] {
  const dir = sortDir === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => compareOptions(a, b, sortBy) * dir)
}

/** Build selected-summary lookup keyed by picker option code. */
function toKnownMap<TOption extends { code: string }>(rows: readonly TOption[]): ReadonlyMap<string, TOption> {
  return new Map(rows.map((row) => [row.code, row]))
}

/** Merge hydrate requests into a stable set for selected-pane loading state. */
function mergeCodes(prev: ReadonlySet<string>, codes: readonly string[]): ReadonlySet<string> {
  let changed = false
  const next = new Set(prev)
  for (const code of codes) {
    if (!next.has(code)) {
      next.add(code)
      changed = true
    }
  }
  return changed ? next : prev
}
