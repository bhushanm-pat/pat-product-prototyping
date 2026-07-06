import { useCallback, useMemo, useRef } from 'react'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  fireRetoolEventAfterStateSync,
  toRetoolSerializableArray,
  toRetoolSerializableObject,
} from '@/backoffice/retool/shared/retool'
import type { PickerBridge } from './types'
import {
  usePaginatedCatalogBridge,
  type CatalogBridgeActions,
  type CatalogBridgeState,
} from './usePaginatedCatalogBridge'

/** Static domain-specific pieces needed to compose a picker catalog bridge. */
export interface DefinedCatalogBridge<TRow, TOption> {
  rowToOption: (row: TRow, fallbackAvailable: boolean) => TOption
  getCode: (option: TOption) => string
  readTotalCount?: (row: TRow) => number
}

/** Event callbacks declared with literal Retool names in the domain bridge. */
export interface CatalogBridgeEvents {
  fetch: () => void
  hydrate: () => void
}

/** Destination for the optional hydrate filter hidden Retool state. */
export type CatalogBridgeHydrateFilter<TFilter> =
  | { kind: 'none' }
  | { kind: 'object'; setState: (filter: RetoolNS.SerializableObject) => void }
  | { kind: 'string'; setState: (filter: Extract<TFilter, string>) => void }

/** Retool hook outputs that stay local to each literal-name bridge file. */
export interface DefinedCatalogBridgeBindings<TRow, TFilter> {
  state: CatalogBridgeState<TRow>
  setParamsState: (params: RetoolNS.SerializableObject) => void
  setHydrateCodesState: (codes: RetoolNS.SerializableArray) => void
  hydrateFilter: CatalogBridgeHydrateFilter<TFilter>
  events: CatalogBridgeEvents
}

/** Define a picker catalog bridge from its domain-specific coercion rules. */
export function defineCatalogBridge<TRow, TOption>(
  definition: DefinedCatalogBridge<TRow, TOption>,
): DefinedCatalogBridge<TRow, TOption> {
  return definition
}

/** Adapt Retool array state into the raw row type consumed by picker coercion. */
export function toCatalogBridgeRows<TRow>(rows: readonly unknown[]): readonly TRow[] {
  return rows as readonly TRow[]
}

/** Return the standard string code key for picker catalog options. */
export function getCatalogOptionCode<TOption extends { code: string }>(option: TOption): string {
  return option.code
}

/** Compose literal Retool hook outputs into the shared picker bridge contract. */
export function useDefinedCatalogBridge<TRow, TOption, TFilter, TParams extends object>(
  definition: DefinedCatalogBridge<TRow, TOption>,
  bindings: DefinedCatalogBridgeBindings<TRow, TFilter>,
): PickerBridge<TOption, TFilter, TParams> {
  const actions = useCatalogBridgeActions<TFilter, TParams>(bindings)
  return usePaginatedCatalogBridge<TRow, TOption, TFilter, TParams>({
    state: bindings.state,
    actions,
    rowToOption: definition.rowToOption,
    getCode: definition.getCode,
    readTotalCount: definition.readTotalCount,
  })
}

/** Build stable action callbacks from Retool setters and event callbacks. */
function useCatalogBridgeActions<TFilter, TParams extends object>(
  bindings: DefinedCatalogBridgeBindings<unknown, TFilter>,
): CatalogBridgeActions<TFilter, TParams> {
  const {
    setParamsState,
    setHydrateCodesState,
    events: { fetch, hydrate },
  } = bindings
  const objectFilterSetter = bindings.hydrateFilter.kind === 'object' ? bindings.hydrateFilter.setState : null
  const stringFilterSetter = bindings.hydrateFilter.kind === 'string' ? bindings.hydrateFilter.setState : null
  const latestRef = useRef({
    setParamsState,
    setHydrateCodesState,
    objectFilterSetter,
    stringFilterSetter,
    fetch,
    hydrate,
  })
  latestRef.current = {
    setParamsState,
    setHydrateCodesState,
    objectFilterSetter,
    stringFilterSetter,
    fetch,
    hydrate,
  }

  const setParams = useCallback((params: TParams) => {
    latestRef.current.setParamsState(toRetoolSerializableObject(params))
    fireRetoolEventAfterStateSync(() => latestRef.current.fetch())
  }, [])
  const hydrateCodes = useCallback((codes: readonly string[], filter: TFilter) => {
    const latest = latestRef.current
    latest.setHydrateCodesState(toRetoolSerializableArray(codes))
    if (latest.objectFilterSetter !== null) {
      latest.objectFilterSetter(toRetoolSerializableObject(filter as object))
    }
    if (latest.stringFilterSetter !== null && typeof filter === 'string') {
      latest.stringFilterSetter(filter as Extract<TFilter, string>)
    }
    fireRetoolEventAfterStateSync(() => latestRef.current.hydrate())
  }, [])
  const retry = useCallback(() => latestRef.current.fetch(), [])

  return useMemo(() => ({ setParams, hydrateCodes, retry }), [setParams, hydrateCodes, retry])
}
