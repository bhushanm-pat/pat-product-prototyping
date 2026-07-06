import { useMemo } from 'react'

/**
 * Normalize the five hidden contract inputs every editor reads from Retool
 * (requested-id, load query state, save query state) into a typed shape
 * with empty-strings collapsed to `null`. Editors declare their own
 * `Retool.useStateX` calls — retool-ccl's manifest scanner and the
 * `retool-state-hook-literal-name` lint rule require every `name`,
 * `label`, and `description` to be a string literal at the call site, so
 * the hook calls cannot be hoisted into a shared hook with runtime
 * arguments. This hook consumes the already-read values and memoizes the
 * resulting contract object so consumers downstream can rely on
 * referential stability.
 */

/** Raw inputs for `useEditorLoadContract`. The two `*Raw` fields hold the
 *  string Retool delivers (empty string when no error); we collapse those
 *  to `null` so consumers can use a single nullable check. */
export interface EditorLoadContractInputs {
  /** From `Retool.useStateString({ name: 'requestedCode'|'requestedId' })`. */
  requestedCode: string
  /** From `{{ <getQuery>.isFetching }}`. */
  isLoading: boolean
  /** From `{{ <getQuery>.error?.message ?? '' }}`. Empty string → no error. */
  loadErrorRaw: string
  /** From `{{ <saveQuery>.isFetching }}` (or OR-chain for create+update). */
  isSaving: boolean
  /** From `{{ <saveQuery>.error?.message ?? '' }}`. Empty string → no error. */
  saveErrorRaw: string
}

/** Normalized shape consumed by editor state machines. */
export interface EditorLoadContract {
  requestedCode: string
  isLoading: boolean
  loadError: string | null
  isSaving: boolean
  saveError: string | null
}

/** Collapse Retool empty-string sentinels into typed `null` values. */
export function useEditorLoadContract(inputs: EditorLoadContractInputs): EditorLoadContract {
  const { requestedCode, isLoading, loadErrorRaw, isSaving, saveErrorRaw } = inputs
  return useMemo<EditorLoadContract>(
    () => ({
      requestedCode,
      isLoading,
      loadError: loadErrorRaw.length > 0 ? loadErrorRaw : null,
      isSaving,
      saveError: saveErrorRaw.length > 0 ? saveErrorRaw : null,
    }),
    [requestedCode, isLoading, loadErrorRaw, isSaving, saveErrorRaw],
  )
}
