import { useMemo } from 'react'

/**
 * The load state machine for editor components.
 *
 * Five mutually-exclusive states distinguished so the editor never silently
 * renders "create mode" when the load is actually in flight, errored, or
 * returned nothing for a requested id. See
 * `docs/reports/editor-state-contract.md` for the full diagram and the bug
 * this file prevents (a user on a slow network inserting a duplicate row
 * because the empty form looked identical to the "+ New" view).
 */

/** Union of every load state. Discriminate on `kind`. */
export type LoadStatus<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'not-found' }
  | { kind: 'new' }
  | { kind: 'loaded'; data: T }

/** Inputs to the state machine. Each field corresponds to one Retool-bound
 *  input prop on the editor component. */
export interface LoadStateInputs<T> {
  /** The deserialized load payload (e.g. `coerceLoadedBundle(rawBundle)`).
   *  null while loading, after an error, or for create mode. */
  raw: T | null
  /** Bound to `{{ <getQuery>.isFetching }}`. */
  isLoading: boolean
  /** Bound to `{{ <getQuery>.error ? <getQuery>.error.message : '' }}`.
   *  Empty string is treated as "no error" since Retool sends string props. */
  error: string | null
  /** Bound to `{{ url.searchParams.code ?? '' }}`. Empty string means
   *  "no id requested" → create mode. */
  requestedId: string | null
}

/**
 * Classify the current load into one of five states. Order of checks matters:
 *
 *   1. `requestedId` empty → `new` (we never care about isLoading/error in
 *      create mode; the query was never meant to run).
 *   2. `error` non-empty → `error` (even if the query is still retrying).
 *   3. `isLoading` AND `raw` null → `loading`.
 *   4. `raw` null and we asked for an id → `not-found` (the query finished
 *      but returned nothing for this id).
 *   5. `raw` present → `loaded`.
 */
export function useRetoolLoadState<T>(inputs: LoadStateInputs<T>): LoadStatus<T> {
  const { raw, isLoading, error, requestedId } = inputs
  // useMemo keeps the LoadStatus object reference-stable between renders
  // with unchanged inputs — matters when consumers pass it to React.memo'd
  // subtrees. Also earns the `use` prefix honestly.
  return useMemo<LoadStatus<T>>(() => {
    const hasRequestedId = requestedId !== null && requestedId !== undefined && requestedId.length > 0

    if (!hasRequestedId) return { kind: 'new' }
    if (error !== null && error.length > 0) return { kind: 'error', message: error }
    if (raw === null && isLoading) return { kind: 'loading' }
    if (raw === null) return { kind: 'not-found' }
    return { kind: 'loaded', data: raw }
  }, [raw, isLoading, error, requestedId])
}
