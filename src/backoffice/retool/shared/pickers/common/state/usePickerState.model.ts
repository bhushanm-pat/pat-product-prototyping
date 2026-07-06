import { clampPage } from '../helpers'
import type { BasePickerParams, SortDir } from '../types'

/**
 * Behaviour when `stage` is called at or above the `max` cap.
 *
 * - `'block'` rejects the stage silently.
 * - `'replace'` drops the current staged set and keeps only the new code.
 */
export type OverflowStrategy = 'block' | 'replace'

/** React-side ephemeral state of one modal session. */
export interface PickerLocalState<TParams> {
  staged: readonly string[]
  params: TParams
  rawQuery: string
}

/** Reducer actions for the picker modal's local state machine. */
export type PickerStateAction<TFilter, TSortCol extends string> =
  | { type: 'stage'; code: string; max: number }
  | { type: 'unstage'; code: string }
  | {
      type: 'reset'
      initial: readonly string[]
      filter: TFilter
      max: number
    }
  | { type: 'setQuery'; q: string }
  | { type: 'commitQuery' }
  | { type: 'setSort'; sortBy: TSortCol; sortDir: SortDir }
  | { type: 'setPage'; page: number; totalCount: number }
  | { type: 'setLimit'; limit: number }

/** Configuration for `makePickerReducer`: initial params builder and overflow policy. */
export interface PickerReducerConfig<TParams, TFilter> {
  initialParams: (filter: TFilter) => TParams
  overflow: OverflowStrategy
}

/** Build the picker state reducer for given param shape and overflow policy. */
export function makePickerReducer<TParams extends BasePickerParams<TSortCol>, TFilter, TSortCol extends string>(
  config: PickerReducerConfig<TParams, TFilter>,
): (state: PickerLocalState<TParams>, action: PickerStateAction<TFilter, TSortCol>) => PickerLocalState<TParams> {
  const { initialParams, overflow } = config
  return (state, action) => {
    switch (action.type) {
      case 'stage':
        return stageReducer(state, action.code, action.max, overflow)
      case 'unstage':
        return {
          ...state,
          staged: state.staged.filter((c) => c !== action.code),
        }
      case 'reset': {
        const cap = Math.max(1, action.max)
        return {
          staged: action.initial.slice(0, cap),
          params: initialParams(action.filter),
          rawQuery: '',
        }
      }
      case 'setQuery':
        return { ...state, rawQuery: action.q }
      case 'commitQuery':
        if (state.params.q === state.rawQuery) return state
        return {
          ...state,
          params: { ...state.params, q: state.rawQuery, offset: 0 },
        }
      case 'setSort':
        return {
          ...state,
          params: {
            ...state.params,
            sortBy: action.sortBy,
            sortDir: action.sortDir,
            offset: 0,
          },
        }
      case 'setPage': {
        const clamped = clampPage(action.page, state.params.limit, action.totalCount)
        const nextOffset = clamped * state.params.limit
        if (nextOffset === state.params.offset) return state
        return { ...state, params: { ...state.params, offset: nextOffset } }
      }
      case 'setLimit':
        return {
          ...state,
          params: { ...state.params, limit: action.limit, offset: 0 },
        }
    }
  }
}

/**
 * Derive `{ shown, hidden }` when the right pane hides rows that are
 * already present in the staged selection.
 */
export function splitRowsByStaged<T extends { code: string }>(
  rows: readonly T[],
  staged: readonly string[],
): { shown: readonly T[]; hidden: number } {
  if (staged.length === 0) return { shown: rows, hidden: 0 }
  const stagedSet = new Set(staged)
  const shown: T[] = []
  let hidden = 0
  for (const row of rows) {
    if (stagedSet.has(row.code)) hidden += 1
    else shown.push(row)
  }
  return { shown, hidden }
}

/** Shallow-equal comparison of two param objects with identical key sets. */
export function paramsEqual<TParams extends BasePickerParams<string>>(a: TParams, b: TParams): boolean {
  const aKeys = paramKeys(a)
  const bKeys = paramKeys(b)
  if (aKeys.length !== bKeys.length) return false
  for (const key of aKeys) {
    if (a[key] !== b[key]) return false
  }
  return true
}

/** True when only the search-query field changed between previous and next params. */
export function isOnlyQueryChange<TParams extends BasePickerParams<string>>(previous: TParams, next: TParams): boolean {
  if (previous.q === next.q) return false
  const keys = paramKeys(next)
  for (const key of keys) {
    if (key === 'q') continue
    if (previous[key] !== next[key]) return false
  }
  return true
}

function paramKeys<TParams extends BasePickerParams<string>>(params: TParams): Array<keyof TParams> {
  return Object.keys(params) as Array<keyof TParams>
}

/** Apply a stage action honouring the configured overflow policy and capacity. */
function stageReducer<TParams>(
  state: PickerLocalState<TParams>,
  code: string,
  max: number,
  overflow: OverflowStrategy,
): PickerLocalState<TParams> {
  const cap = Math.max(1, max)
  if (overflow === 'replace' && cap === 1) {
    if (state.staged.length === 1 && state.staged[0] === code) return state
    return { ...state, staged: [code] }
  }
  if (state.staged.includes(code)) return state
  if (state.staged.length >= cap) return state
  return { ...state, staged: [...state.staged, code] }
}
