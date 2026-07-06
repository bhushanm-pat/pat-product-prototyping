import { useMemo } from 'react'

/**
 * The save state surface for editor components.
 *
 * Today this is a thin pass-through of the two hidden Retool inputs that
 * every editor should bind: `<saveQuery>.isFetching` and `<saveQuery>.error`.
 * It exists as a dedicated hook so:
 *
 *  - every editor converges on the same shape (easier to grep, easier to
 *    lift into a shared `<SaveBar>` primitive later),
 *  - future behaviour (client-side debounce, idempotency key, toast-on-
 *    success suppression) can land in one place instead of twelve,
 *  - the hook's presence in the component makes the save contract visible
 *    even before a reader reads the JSX.
 *
 * Normalises empty-string error to `null` so consumers only branch on a
 * single nullish check.
 */

/** Inputs — one field per Retool-bound hidden input. */
export interface SaveStateInputs {
  /** Bound to `{{ <saveQuery>.isFetching }}`. */
  isSaving: boolean
  /** Bound to `{{ <saveQuery>.error ? <saveQuery>.error.message : '' }}`.
   *  Empty string is treated as "no error". */
  lastError: string | null
}

/** Output — consumed by the editor's Save bar and error banner. */
export interface SaveState {
  isSaving: boolean
  lastError: string | null
}

/** Normalise the host query's save signals into the editor's save state. */
export function useRetoolSaveState({ isSaving, lastError }: SaveStateInputs): SaveState {
  return useMemo<SaveState>(
    () => ({
      isSaving,
      lastError: lastError !== null && lastError.length > 0 ? lastError : null,
    }),
    [isSaving, lastError],
  )
}
