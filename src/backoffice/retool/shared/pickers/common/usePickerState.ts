/**
 * Generic modal-session state hook shared by every domain picker. Handles
 * staging, manual search-query commit, sorting, and pagination; stays
 * agnostic of the concrete option/params/filter shapes via type
 * parameters.
 *
 * Companion hook `useDebouncedFetch` commits params to the bridge with a
 * trailing debounce on `q` and immediate commit on every other field. All
 * side effects live in `useEffect` — the earlier render-body variant has
 * been removed because it invoked `bridge.setParams` (and therefore a
 * cross-component Retool state setter) during render, a correctness bug
 * under React 18 concurrent rendering.
 */

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { pageFromOffset } from './helpers'
import {
  isOnlyQueryChange,
  makePickerReducer,
  paramsEqual,
  splitRowsByStaged,
  type OverflowStrategy,
  type PickerLocalState,
} from './state/usePickerState.model'
import type { BasePickerParams, PickerBridge, SortDir } from './types'
import { PAGE_SIZE_OPTIONS } from './types'

export { splitRowsByStaged }
export type { OverflowStrategy, PickerLocalState }

/** Controller surface returned by `useGenericPickerState`. */
export interface PickerController<TParams, TFilter, TSortCol extends string> {
  state: PickerLocalState<TParams>
  stage: (code: string, max: number) => void
  unstage: (code: string) => void
  reset: (initial: readonly string[], filter: TFilter, max: number) => void
  setQuery: (q: string) => void
  /** Commit `rawQuery` into `params.q` from the explicit Search action. */
  commitQuery: () => void
  setSort: (sortBy: TSortCol, sortDir: SortDir) => void
  setPage: (page: number, totalCount: number) => void
  setLimit: (limit: number) => void
  /** Convenience derived value: current 0-based page. */
  page: number
  pageSizeOptions: readonly number[]
}

/** Options for `useGenericPickerState`. */
export interface PickerStateOptions<TParams, TFilter> {
  initialParams: (filter: TFilter) => TParams
  /** Default `'block'`; set to `'replace'` for single-select pickers. */
  overflow?: OverflowStrategy
}

/**
 * Generic state hook for a paginated picker modal. Initialises `staged`
 * from the caller's initial codes (trimmed to `max`) and sets up params
 * from `options.initialParams(filter)`.
 */
export function useGenericPickerState<TParams extends BasePickerParams<TSortCol>, TFilter, TSortCol extends string>(
  initial: readonly string[],
  filter: TFilter,
  max: number,
  options: PickerStateOptions<TParams, TFilter>,
): PickerController<TParams, TFilter, TSortCol> {
  const overflow: OverflowStrategy = options.overflow ?? 'block'
  const { initialParams } = options

  const reducer = useMemo(
    () => makePickerReducer<TParams, TFilter, TSortCol>({ initialParams, overflow }),
    [initialParams, overflow],
  )

  const [state, dispatch] = useReducer(reducer, { initial, filter, max }, (init): PickerLocalState<TParams> => ({
    staged: init.initial.slice(0, Math.max(1, init.max)),
    params: initialParams(init.filter),
    rawQuery: '',
  }))

  const stage = useCallback((code: string, cap: number) => dispatch({ type: 'stage', code, max: cap }), [])
  const unstage = useCallback((code: string) => dispatch({ type: 'unstage', code }), [])
  const reset = useCallback(
    (next: readonly string[], nextFilter: TFilter, cap: number) =>
      dispatch({ type: 'reset', initial: next, filter: nextFilter, max: cap }),
    [],
  )
  const setQuery = useCallback((q: string) => dispatch({ type: 'setQuery', q }), [])
  const commitQuery = useCallback(() => dispatch({ type: 'commitQuery' }), [])
  const setSort = useCallback(
    (sortBy: TSortCol, sortDir: SortDir) => dispatch({ type: 'setSort', sortBy, sortDir }),
    [],
  )
  const setPage = useCallback((page: number, totalCount: number) => dispatch({ type: 'setPage', page, totalCount }), [])
  const setLimit = useCallback((limit: number) => dispatch({ type: 'setLimit', limit }), [])

  const page = useMemo(
    () => pageFromOffset(state.params.offset, state.params.limit),
    [state.params.offset, state.params.limit],
  )

  return {
    state,
    stage,
    unstage,
    reset,
    setQuery,
    commitQuery,
    setSort,
    setPage,
    setLimit,
    page,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  }
}

/**
 * Fire `bridge.setParams` on param changes with a trailing `debounceMs`
 * debounce on the `q` field (every other field commits immediately). All
 * work happens in a `useEffect`, so no cross-component state setter is
 * ever invoked during React's render phase — which matters because
 * `bridge.setParams` ultimately calls a Retool `useStateObject` setter in
 * the host editor, and writing to a different component's state during
 * render is a correctness violation.
 */
export function useDebouncedFetch<TParams extends BasePickerParams<string>>(
  params: TParams,
  open: boolean,
  bridge: Pick<PickerBridge<unknown, unknown, TParams>, 'setParams'>,
  debounceMs = 250,
): void {
  // Keep a live ref to the bridge so the effect deps can list only
  // `[params, open]` — including `bridge` in deps would re-fire every
  // time the parent re-renders and rebuilds its bridge memoisation.
  const bridgeRef = useRef(bridge)
  useEffect(() => {
    bridgeRef.current = bridge
  }, [bridge])

  const lastCommittedRef = useRef<TParams | null>(null)
  const genRef = useRef(0)
  const lastOpenRef = useRef(false)
  const { clearTimeouts: clearPendingFetch, scheduleTimeout: scheduleFetch } = useTimeoutRegistry()

  useEffect(() => {
    // Modal closed: cancel any pending debounce, reset the open tracker,
    // and exit. We deliberately do NOT clear lastCommittedRef — reopening
    // with the same params should not refire the same query.
    if (!open) {
      if (lastOpenRef.current) {
        clearPendingFetch()
        lastOpenRef.current = false
      }
      return
    }

    // Modal just opened: commit the current params immediately.
    if (!lastOpenRef.current) {
      lastOpenRef.current = true
      lastCommittedRef.current = params
      bridgeRef.current.setParams(params)
      return
    }

    // Modal was already open and params changed: decide commit vs debounce.
    const previous = lastCommittedRef.current
    if (previous !== null && paramsEqual(previous, params)) return

    const onlyQueryChanged = previous !== null && isOnlyQueryChange(previous, params)
    lastCommittedRef.current = params

    if (onlyQueryChanged) {
      genRef.current += 1
      const gen = genRef.current
      clearPendingFetch()
      scheduleFetch(() => {
        if (gen === genRef.current) bridgeRef.current.setParams(params)
      }, debounceMs)
      return
    }

    clearPendingFetch()
    genRef.current += 1
    bridgeRef.current.setParams(params)
  }, [params, open, debounceMs, clearPendingFetch, scheduleFetch])
}
