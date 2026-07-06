/**
 * Generic picker primitives shared across every `src/shared/pickers/<name>`
 * bucket. Domain pickers (game, purchase-offer, random-reward) parameterise
 * these over their own option/filter/params shapes.
 *
 * Keeping this module free of any domain symbol is the single rule that lets
 * the foundation stay reusable — if a concept is specific to one catalog,
 * it does not belong here.
 */

import type { ReactNode } from 'react'

/** Ascending / descending sort direction — every picker shares this. */
export type SortDir = 'asc' | 'desc'

/**
 * Base shape every params payload must satisfy. Domain params extend this
 * with their own filter fields (scope, type, active, …) and a narrowed
 * `sortBy` literal union.
 */
export interface BasePickerParams<TSortCol extends string = string> {
  q: string
  sortBy: TSortCol
  sortDir: SortDir
  limit: number
  offset: number
}

/**
 * React-facing view of the Retool bridge for a paginated picker. Generic
 * over the option row, the filter the embedder imposes on hydration, and
 * the params payload the Retool SQL query expects.
 */
export interface PickerBridge<TOption, TFilter, TParams> {
  /** Rows returned by the most recent search page. */
  rows: readonly TOption[]
  /** Total count across all pages (derived from `rows[0].totalCount`). */
  totalCount: number
  /** True while the search query is in flight. */
  isLoading: boolean
  /** Server-reported error message, or `null` for no error. */
  error: string | null
  /**
   * Union of every row the search + hydration queries have surfaced so far,
   * keyed by code. Consumers read this to render stable labels in the
   * selected pane across pagination.
   */
  knownByCode: ReadonlyMap<string, TOption>
  /**
   * Codes the hydration query has resolved (whether it found them or not).
   * `knownByCode.has(code) === false && hydratedCodes.has(code) === true`
   * means "the DB confirmed this code does not exist".
   */
  hydratedCodes: ReadonlySet<string>
  /** True while the hydration query is in flight. */
  isHydrating: boolean
  /** Kicks a new search with the given params. */
  setParams: (p: TParams) => void
  /** Triggers a hydration round for a batch of codes under a given filter. */
  hydrateCodes: (codes: readonly string[], filter: TFilter) => void
  /** Retries the last failed search. */
  retry: () => void
}

/**
 * Declarative column descriptor used by the generic picker table. `key` is
 * the column id (also used to look up default cell text from the row);
 * `render` overrides the default text renderer when the column is more than
 * a highlighted string.
 */
export interface ColumnDef<TOption, TCol extends string> {
  key: TCol
  label: string
  /** CSS-module class name from `Picker.module.css` — e.g. `styles.colCode`. */
  className?: string
  /** Custom renderer. Defaults to highlighting `row[key]` with `query`. */
  render?: (row: TOption, query: string) => ReactNode
}

/**
 * Visual classification for one saved code in the selected pane. Resolving
 * a code to this discriminated union centralises the "available / no longer
 * available / not found / loading" decision.
 */
export type SelectionAvailability<TOption> =
  | { kind: 'available'; option: TOption }
  | { kind: 'unavailable'; option: TOption }
  | { kind: 'unknown'; code: string }
  | { kind: 'loading'; code: string }

/** Default rows-per-page for a freshly opened picker modal. */
export const DEFAULT_PAGE_SIZE = 20

/** Build the canonical first-page params for a picker sorted ascending. */
export function buildInitialPickerParams<TSortCol extends string>(sortBy: TSortCol): BasePickerParams<TSortCol> {
  return {
    q: '',
    sortBy,
    sortDir: 'asc',
    limit: DEFAULT_PAGE_SIZE,
    offset: 0,
  }
}

/** Build a reusable no-filter initializer for pickers with static first-page params. */
export function buildStaticInitialPickerParams<TSortCol extends string>(
  sortBy: TSortCol,
): () => BasePickerParams<TSortCol> {
  return () => buildInitialPickerParams(sortBy)
}

/** Pagination choices offered in the pager dropdown. */
export const PAGE_SIZE_OPTIONS: readonly number[] = [10, 20, 50, 100]
