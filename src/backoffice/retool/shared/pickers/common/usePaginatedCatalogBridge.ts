/**
 * Generic composer that turns raw Retool-state + action pairs into a
 * `PickerBridge<TOption, TFilter, TParams>`. Every domain picker shares
 * the same search+hydrate two-query pattern, so the bridge plumbing is
 * identical apart from the row coercion and event names — both of which
 * the caller supplies.
 *
 * Correctness note: the earlier version of this composer wrote to
 * `requestedCodesRef` and called `setHydratedCodes` inside the render
 * body (guarded by `!isHydrating`). That is a render-phase setState and
 * ref mutation, which React 18 concurrent rendering may replay; the
 * pattern is replaced with a `useEffect` keyed on `[isHydrating]` that
 * drains the ref and commits the next hydrated-codes set only on the
 * settle transition.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { readBoolean } from '@/backoffice/retool/shared/retool'
import { coerceNullablePgCount } from './coercion'
import type { PickerBridge } from './types'

const EMPTY_ROWS: readonly unknown[] = []

/**
 * Raw state inputs this composer reads — each domain picker declares
 * matching hidden Retool state hooks in its adapter and passes the
 * result here.
 */
export interface CatalogBridgeState<TRow> {
  rows: readonly TRow[]
  isLoading: boolean
  errorMessage: string
  hydrated: readonly TRow[]
  isHydrating: boolean
  hydrateErrorMessage?: string
}

/** Actions paired with the state — forwarded directly into the bridge. */
export interface CatalogBridgeActions<TFilter, TParams> {
  setParams: (p: TParams) => void
  hydrateCodes: (codes: readonly string[], filter: TFilter) => void
  retry: () => void
}

/** Options passed to `usePaginatedCatalogBridge`. */
export interface PaginatedCatalogBridgeOptions<TRow, TOption, TFilter, TParams> {
  state: CatalogBridgeState<TRow>
  actions: CatalogBridgeActions<TFilter, TParams>
  /** Coerce one raw row into a typed option. `fallbackAvailable` supplies
   *  the default for rows that don't carry an `isAvailable` flag. */
  rowToOption: (row: TRow, fallbackAvailable: boolean) => TOption
  /** Extract the code key from a typed option — keyed lookups use this. */
  getCode: (option: TOption) => string
  /**
   * Extract `totalCount` off a raw row. Defaults to reading a number or
   * Postgres int8 string from the `totalCount` field.
   */
  readTotalCount?: (row: TRow) => number
}

/**
 * Compose a `PickerBridge<TOption, TFilter, TParams>` from raw Retool
 * state + actions + row coercion. The returned bridge holds a stable
 * identity across renders except when one of its inputs changes — the
 * whole object is memoised below.
 */
export function usePaginatedCatalogBridge<TRow, TOption, TFilter, TParams>(
  options: PaginatedCatalogBridgeOptions<TRow, TOption, TFilter, TParams>,
): PickerBridge<TOption, TFilter, TParams> {
  const { state, actions, rowToOption, getCode, readTotalCount } = options
  const rows = arrayOrEmpty<TRow>(state.rows)
  const hydrated = arrayOrEmpty<TRow>(state.hydrated)
  const derived = useDerivedCatalog<TRow, TOption>({
    rows,
    hydrated,
    rowToOption,
    getCode,
    readTotalCount,
  })
  const hydratedCodes = useHydratedCodesDrain(state.isHydrating, (state.hydrateErrorMessage ?? '').length > 0)

  const hydrateCodes = useCallback(
    (codes: readonly string[], filter: TFilter) => {
      if (codes.length === 0) return
      hydratedCodes.markRequested(codes)
      actions.hydrateCodes(codes, filter)
    },
    [actions, hydratedCodes],
  )

  const setParams = useCallback(
    (p: TParams) => {
      actions.setParams(p)
    },
    [actions],
  )

  const { isLoading, errorMessage, isHydrating } = state
  const { retry } = actions

  return useMemo<PickerBridge<TOption, TFilter, TParams>>(
    () => ({
      rows: derived.coercedRows,
      totalCount: derived.totalCount,
      isLoading,
      error: errorMessage.length > 0 ? errorMessage : null,
      knownByCode: derived.knownByCode,
      hydratedCodes: hydratedCodes.value,
      isHydrating,
      setParams,
      hydrateCodes,
      retry,
    }),
    [derived, isLoading, errorMessage, hydratedCodes.value, isHydrating, setParams, hydrateCodes, retry],
  )
}

/** Retool array state can briefly arrive as an object/null; keep bridges non-crashing. */
function arrayOrEmpty<TRow>(value: readonly TRow[]): readonly TRow[] {
  return Array.isArray(value) ? value : (EMPTY_ROWS as readonly TRow[])
}

/** Inputs for deriving the picker option catalog from raw + hydrated rows. */
interface UseDerivedCatalogInput<TRow, TOption> {
  rows: readonly TRow[]
  hydrated: readonly TRow[]
  rowToOption: (row: TRow, fallbackAvailable: boolean) => TOption
  getCode: (option: TOption) => string
  readTotalCount: ((row: TRow) => number) | undefined
}

/** Output of `useDerivedCatalog`: coerced rows, known-by-code map, total count. */
interface DerivedCatalog<TOption> {
  coercedRows: readonly TOption[]
  knownByCode: ReadonlyMap<string, TOption>
  totalCount: number
}

/** Memoise rows + hydrated rows into picker options, lookup map, and total count. */
function useDerivedCatalog<TRow, TOption>(input: UseDerivedCatalogInput<TRow, TOption>): DerivedCatalog<TOption> {
  const { rows, hydrated, rowToOption, getCode, readTotalCount } = input

  const coercedRows = useMemo(() => rows.map((r) => rowToOption(r, true)), [rows, rowToOption])

  const knownByCode = useMemo(() => {
    const map = new Map<string, TOption>()
    for (const option of coercedRows) {
      const code = getCode(option)
      if (code.length > 0) map.set(code, option)
    }
    for (const row of hydrated) {
      const fallback = readIsAvailable(row)
      const option = rowToOption(row, fallback)
      const code = getCode(option)
      if (code.length > 0) map.set(code, option)
    }
    return map
  }, [coercedRows, hydrated, rowToOption, getCode])

  const totalCount = useMemo(() => {
    const first = rows[0]
    if (first === undefined) return 0
    if (readTotalCount !== undefined) return readTotalCount(first)
    return readTotalCountDefault(first)
  }, [rows, readTotalCount])

  return { coercedRows, knownByCode, totalCount }
}

/** Drain pattern for tracking which codes have been requested for hydration. */
interface HydratedCodesDrain {
  value: ReadonlySet<string>
  markRequested: (codes: readonly string[]) => void
}

/** Track requested hydration codes and commit them once the query settles. */
function useHydratedCodesDrain(isHydrating: boolean, hasHydrateError: boolean): HydratedCodesDrain {
  const [hydratedCodes, setHydratedCodes] = useState<ReadonlySet<string>>(() => new Set())
  const requestedCodesRef = useRef<Set<string>>(new Set())

  // Drain requested codes only when hydration settles. Doing this in an
  // effect means we never write to state during render.
  useEffect(() => {
    if (isHydrating) return
    if (hasHydrateError) return
    if (requestedCodesRef.current.size === 0) return
    const drained = requestedCodesRef.current
    requestedCodesRef.current = new Set()
    setHydratedCodes((prev) => mergeCodes(prev, drained))
  }, [isHydrating, hasHydrateError])

  const markRequested = useCallback((codes: readonly string[]): void => {
    for (const c of codes) requestedCodesRef.current.add(c)
  }, [])

  return { value: hydratedCodes, markRequested }
}

/** Add drained codes to the prev set, returning prev unchanged when nothing is new. */
function mergeCodes(prev: ReadonlySet<string>, drained: ReadonlySet<string>): ReadonlySet<string> {
  let changed = false
  const next = new Set(prev)
  for (const code of drained) {
    if (!next.has(code)) {
      next.add(code)
      changed = true
    }
  }
  return changed ? next : prev
}

/** Default reader for `totalCount` on the first row when no extractor is supplied. */
function readTotalCountDefault<TRow>(row: TRow): number {
  const value = (row as { totalCount?: unknown }).totalCount
  return coerceNullablePgCount(typeof value === 'string' || typeof value === 'number' ? value : null) ?? 0
}

/** Read the boolean `isAvailable` flag off a row, defaulting to true when missing. */
function readIsAvailable<TRow>(row: TRow): boolean {
  const value = (row as { isAvailable?: unknown }).isAvailable
  return readBoolean(value, true)
}
