import { useEffect, useRef } from 'react'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { fireRetoolEventAfterStateSync } from './eventSync'
import { toRetoolSerializableObject } from './types'

/**
 * Minimal slice of `useListQuery`'s state surface this hook reads from.
 * Local instead of importing `UseListQueryResult` from `@/backoffice/retool/shared/list` so
 * the dependency arrow stays one-way (features → list, features → retool).
 * The list bucket itself imports nothing from retool.
 */
export interface ListBridgeQueryState<TFilters extends object> {
  filters: TFilters
  sort: { column: string; dir: 'asc' | 'desc' }
  page: number
  pageSize: number
  version: number
  action?: string
}

/**
 * Hidden-output setters every list-page bridge mirrors filter / sort /
 * page state into. Setters come from `Retool.useStateX` calls in the
 * caller's bridge file (the retool-ccl manifest scanner requires literal
 * `name` strings at component source, so the hooks themselves stay there).
 */
export interface ListBridgeOutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setActionOut?: (next: string) => void
}

/**
 * Wires `useListQuery` state into a Retool widget's hidden outputs and
 * fires the `fetch` event whenever the version counter bumps.
 *
 * **Why refs instead of effect deps**: in the real Retool runtime,
 * `useEventCallback` and `useStateX` setters can return new identities on
 * every render. Listing them in `useEffect` dependency arrays causes every
 * effect to re-fire each render, which on a sort-header click produces an
 * infinite fetch loop (sort → fetch → rows → re-render → new callback
 * identity → effect re-fires → fetch → …). Pinning the callbacks into a
 * `useRef` keeps the effect deps lean (`[list.filters]`, `[list.sort]`,
 * `[list.page]`, `[list.pageSize]`, `[list.version]`) so each effect only
 * fires when its source state actually changes.
 *
 * Mirrors the pattern from `@/backoffice/retool/shared/retool/useEditableEntity` — see its
 * doc comment for the full rationale.
 */
export function useListBridgeMirror<TFilters extends object>(
  list: ListBridgeQueryState<TFilters>,
  outs: ListBridgeOutputSetters,
  fireFetch: () => void,
): void {
  const ref = useRef({ outs, fireFetch })
  ref.current = { outs, fireFetch }

  useEffect(() => {
    ref.current.outs.setFiltersOut(toRetoolSerializableObject(list.filters))
  }, [list.filters])
  useEffect(() => {
    ref.current.outs.setSortOut(toRetoolSerializableObject(list.sort))
  }, [list.sort])
  useEffect(() => {
    ref.current.outs.setPageOut(list.page)
  }, [list.page])
  useEffect(() => {
    ref.current.outs.setPageSizeOut(list.pageSize)
  }, [list.pageSize])
  useEffect(() => {
    ref.current.outs.setActionOut?.(list.action ?? '')
  }, [list.action])
  useEffect(() => {
    if (list.version === 0) return
    fireRetoolEventAfterStateSync(ref.current.fireFetch)
  }, [list.version])
}
