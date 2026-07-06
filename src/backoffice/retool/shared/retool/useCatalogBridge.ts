import { useCallback, useEffect, useRef } from 'react'

const EMPTY_CATALOG_DATA: readonly never[] = []

/**
 * A catalog bridge — the component-facing view of a Retool-hosted catalog
 * (game products, offer templates, xp variants, random-reward templates).
 * Loads on demand, exposes loading + error state, and surfaces a retry.
 */
export interface CatalogBridge<T> {
  data: readonly T[]
  isLoading: boolean
  /** Non-null when the last fetch failed. Message comes from the host query's
   *  `error.message` via the `<catalog>Error` hidden prop. */
  error: string | null
  /** Request the host Retool app to load this catalog. Fires the bound
   *  `fetch<Catalog>` event once per bridge instance (re-arms when `error`
   *  flips non-null so a failed catalog can recover). Safe to call on every
   *  render. */
  ensure: () => void
  /** Force a fetch regardless of prior ensure() state. Use for explicit
   *  "Retry" UI affordances. */
  retry: () => void
}

/** Inputs to useCatalogBridge — the three host signals + the fetch callback.
 *  `error` is optional so editors still on the pre-contract wiring (no
 *  `<catalog>Error` prop) keep compiling; their bridges just report null.
 *
 *  `autoFetched` declares that the host Retool query auto-fires on screen
 *  mount (per ADR-0001 "scoped" classification). When set, `ensure()` is a
 *  no-op so editor mount-effects don't trigger Retool's "duplicate query run
 *  caused query to terminate early" warning. `retry()` always fires (e.g. for
 *  an explicit user-triggered Retry button). Default false (orphan / picker
 *  queries that the editor must trigger). */
export interface CatalogBridgeOptions<T> {
  data: readonly T[]
  isLoading: boolean
  error?: string | null
  onFetch: () => void
  autoFetched?: boolean
}

/** Inputs for catalog hooks backed by Retool `useStateX` outputs. */
export interface RetoolCatalogBridgeOptions<T> {
  /** Raw `Retool.useStateArray` output. */
  data: unknown
  /** Raw `Retool.useStateBoolean` loading output. */
  isLoading: boolean
  /** Raw hidden `Retool.useStateString` error-message output. */
  errorMessage: string
  /** Retool event callback that fetches this catalog. */
  onFetch: () => void
  /** Whether the host query auto-fetches on Retool screen mount. */
  autoFetched?: boolean
}

/**
 * Wire a Retool-hosted catalog into a small React-side API.
 *
 * The ensure() guard is a single ref so repeat calls within a mount do not
 * refire the Retool event. When the host query fails (`error` prop flips to
 * a non-null string) we clear the guard so the next `ensure()` — typically
 * triggered by a Retry affordance — actually refires. `retry()` always
 * fires, independent of the guard, for UI that wants explicit control.
 */
export function useCatalogBridge<T>({
  data,
  isLoading,
  error = null,
  onFetch,
  autoFetched = false,
}: CatalogBridgeOptions<T>): CatalogBridge<T> {
  const hasRequested = useRef(false)
  const prevError = useRef<string | null>(error)
  const safeData = Array.isArray(data) ? data : EMPTY_CATALOG_DATA

  // When the host query reports a new error, re-arm so ensure() refires on
  // the next call. We don't fire immediately here — the caller decides when
  // to retry (a user click, an effect, etc.).
  useEffect(() => {
    if (error !== null && prevError.current === null) {
      hasRequested.current = false
    }
    prevError.current = error
  }, [error])

  const ensure = useCallback(() => {
    // ADR-0001: scoped queries auto-fire on screen mount; refiring them via
    // ensure() raises Retool's "duplicate query run caused query to terminate
    // early". Editors can call ensure() unconditionally for every catalog —
    // the autoFetched flag absorbs the asymmetry.
    if (autoFetched) return
    if (hasRequested.current) return
    hasRequested.current = true
    onFetch()
  }, [autoFetched, onFetch])

  const retry = useCallback(() => {
    hasRequested.current = true
    onFetch()
  }, [onFetch])

  return { data: safeData, isLoading, error, ensure, retry }
}

/**
 * Build a catalog bridge from Retool's raw state-hook outputs.
 *
 * Retool state declarations stay in feature files because the manifest
 * scanner requires literal hook names, labels, and descriptions there.
 */
export function useRetoolCatalogBridge<T>({
  data,
  isLoading,
  errorMessage,
  onFetch,
  autoFetched,
}: RetoolCatalogBridgeOptions<T>): CatalogBridge<T> {
  return useCatalogBridge<T>({
    data: data as readonly T[],
    isLoading,
    error: errorMessage.length > 0 ? errorMessage : null,
    onFetch,
    autoFetched,
  })
}
