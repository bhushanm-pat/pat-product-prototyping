import { useCallback, useMemo, useRef, useState } from 'react'
import type { SortDir, SortState } from './types'

/** Configuration for {@link useListQuery}. */
export interface UseListQueryOptions<TFilters extends object> {
  initialFilters: TFilters
  initialSort?: SortState
  initialPage?: number
  initialPageSize?: number
}

/**
 * Last user intent that changed list query state. Retool bridges use this to
 * distinguish search/refresh from sort and pagination refetches.
 */
export type ListQueryAction = 'initial' | 'search' | 'refresh' | 'clear' | 'sort' | 'page' | 'pageSize'

/**
 * Pure-React state for a list page: filters + sort + pagination + an
 * incrementing `version` counter that callers watch via `useEffect` to
 * trigger their Retool query.
 *
 * Trigger semantics (matches prod's Search-button-driven UX):
 *   - `setFilter` — does NOT bump version. The user has to press Search,
 *     hit Enter inside an input, or change a sort/page to refetch. This
 *     mirrors prod's RewardTemplatesContainer / QLTemplatesContainer.
 *   - `applyFilters` — resets to page 0 and bumps version. Used by the
 *     Search button because a narrowed result set can have fewer pages.
 *   - `refresh` — bumps version. Used by the manual refresh icon.
 *   - `resetFilters` — restores `initialFilters` AND bumps version, so
 *     "Clear" both empties the form and re-runs the query.
 *   - `setSort` / `toggleSort` / `setPage` / `setPageSize` — all bump
 *     version, because changing one of those without a refetch produces
 *     a stale view.
 */
export interface UseListQueryResult<TFilters extends object> {
  filters: TFilters
  setFilter: <K extends keyof TFilters>(key: K, value: TFilters[K]) => void
  setFilters: (next: TFilters) => void
  resetFilters: () => void
  sort: SortState
  setSort: (next: SortState) => void
  toggleSort: (column: string) => void
  page: number
  pageSize: number
  setPage: (next: number) => void
  setPageSize: (next: number) => void
  version: number
  action: ListQueryAction
  applyFilters: () => void
  refresh: () => void
}

const DEFAULT_SORT: SortState = { column: '', dir: 'desc' }

/** Filter slice extracted from useListQuery — state plus mutators. */
interface FilterControls<TFilters extends object> {
  filters: TFilters
  setFilter: UseListQueryResult<TFilters>['setFilter']
  setFilters: UseListQueryResult<TFilters>['setFilters']
  resetFilters: UseListQueryResult<TFilters>['resetFilters']
}

/** Wires the filter mutators with bump + page-reset on reset. */
function useFilterControls<TFilters extends object>(
  initial: TFilters,
  initialRef: { readonly current: TFilters },
  bump: (action: ListQueryAction) => void,
  setPageState: (n: number) => void,
): FilterControls<TFilters> {
  const [filters, setFiltersState] = useState<TFilters>(initial)
  const setFilter = useCallback(<K extends keyof TFilters>(key: K, value: TFilters[K]): void => {
    setFiltersState((prev) => ({ ...prev, [key]: value }))
  }, [])
  const setFilters = useCallback((next: TFilters): void => {
    setFiltersState(next)
  }, [])
  const resetFilters = useCallback((): void => {
    setFiltersState(initialRef.current)
    setPageState(0)
    bump('clear')
  }, [bump, initialRef, setPageState])
  return { filters, setFilter, setFilters, resetFilters }
}

/** Sort slice extracted from useListQuery — column + direction + toggle. */
interface SortControls {
  sort: SortState
  setSort: (next: SortState) => void
  toggleSort: (column: string) => void
}

/** Wires the sort mutators; toggleSort cycles asc → desc on the same column. */
function useSortControls(initial: SortState, bump: (action: ListQueryAction) => void): SortControls {
  const [sort, setSortState] = useState<SortState>(initial)
  const setSort = useCallback(
    (next: SortState): void => {
      setSortState(next)
      bump('sort')
    },
    [bump],
  )
  const toggleSort = useCallback(
    (column: string): void => {
      setSortState((prev) => {
        if (prev.column !== column) return { column, dir: 'asc' }
        const nextDir: SortDir = prev.dir === 'asc' ? 'desc' : 'asc'
        return { column, dir: nextDir }
      })
      bump('sort')
    },
    [bump],
  )
  return { sort, setSort, toggleSort }
}

/**
 * Owns the filter / sort / pagination state for a list page. Stays a pure
 * React hook — no Retool SDK calls — so it tests cleanly with `renderHook`.
 */
export function useListQuery<TFilters extends object>(
  options: UseListQueryOptions<TFilters>,
): UseListQueryResult<TFilters> {
  const initialRef = useRef<TFilters>(options.initialFilters)
  const [page, setPageInternal] = useState<number>(options.initialPage ?? 0)
  const [pageSize, setPageSizeInternal] = useState<number>(options.initialPageSize ?? 50)
  const [version, setVersion] = useState<number>(0)
  const [action, setAction] = useState<ListQueryAction>('initial')
  const bump = useCallback((nextAction: ListQueryAction): void => {
    setAction(nextAction)
    setVersion((v) => v + 1)
  }, [])
  const setPage = useCallback(
    (next: number): void => {
      setPageInternal(next < 0 ? 0 : next)
      bump('page')
    },
    [bump],
  )
  const setPageSize = useCallback(
    (next: number): void => {
      setPageSizeInternal(next < 1 ? 1 : next)
      setPageInternal(0)
      bump('pageSize')
    },
    [bump],
  )
  const filterCtl = useFilterControls<TFilters>(options.initialFilters, initialRef, bump, setPageInternal)
  const sortCtl = useSortControls(options.initialSort ?? DEFAULT_SORT, bump)
  const applyFilters = useCallback((): void => {
    setPageInternal(0)
    bump('search')
  }, [bump])
  const refresh = useCallback((): void => {
    bump('refresh')
  }, [bump])
  return useMemo(
    () => ({
      ...filterCtl,
      ...sortCtl,
      page,
      pageSize,
      setPage,
      setPageSize,
      version,
      action,
      applyFilters,
      refresh,
    }),
    [filterCtl, sortCtl, page, pageSize, setPage, setPageSize, version, action, applyFilters, refresh],
  )
}
