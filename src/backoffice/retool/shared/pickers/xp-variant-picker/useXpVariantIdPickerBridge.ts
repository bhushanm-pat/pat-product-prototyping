import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  coerceStringifiedFiniteId,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import type {
  XpVariantIdOption,
  XpVariantIdPickerBridge,
  XpVariantIdPickerFilter,
  XpVariantIdPickerParams,
} from './types'

/** Raw SQL row for the id-keyed XP-variant picker. */
interface XpVariantIdOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  displayName?: string | null
  abbreviation?: string | null
  active?: unknown
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + events for id-keyed XP variant picker search and hydration. */
export function useXpVariantIdPickerBridge(): XpVariantIdPickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'xpVariantIdPickerParams',
    label: 'XP variant id picker — query params (q/sort/limit/offset)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateIdsState] = Retool.useStateArray({
    name: 'xpVariantIdPickerHydrateIds',
    label: 'XP variant id picker — ids to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchXpVariantIdPickerSearch',
  })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateXpVariantIdPickerIds',
  })

  return useDefinedCatalogBridge<
    XpVariantIdOptionRow,
    XpVariantIdOption,
    XpVariantIdPickerFilter,
    XpVariantIdPickerParams
  >(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState: setHydrateIdsState,
    hydrateFilter: { kind: 'none' },
    events: { fetch: onFetch, hydrate: onHydrate },
  })
}

/** Read Retool-bound id-picker rows, loading flags, and hydrated selected ids. */
function useRetoolState(): CatalogBridgeState<XpVariantIdOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'xpVariantIdPickerRows',
    label: 'XP variant id picker — page rows',
    description: '{{ xpVariantIdPickerSearch.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'xpVariantIdPickerLoading',
    label: 'XP variant id picker — isFetching',
    description: '{{ xpVariantIdPickerSearch.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'xpVariantIdPickerError',
    label: 'XP variant id picker — error message',
    description: "{{ xpVariantIdPickerSearch.error ? xpVariantIdPickerSearch.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'xpVariantIdPickerHydrated',
    label: 'XP variant id picker — hydrated ids',
    description: '{{ xpVariantIdPickerByIds.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'xpVariantIdPickerHydrating',
    label: 'XP variant id picker — hydrating',
    description: '{{ xpVariantIdPickerByIds.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'xpVariantIdPickerHydrateError',
    label: 'XP variant id picker — hydrate error message',
    description: "{{ xpVariantIdPickerByIds.error ? xpVariantIdPickerByIds.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  return {
    rows: toCatalogBridgeRows<XpVariantIdOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<XpVariantIdOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one SQL row into the id-keyed picker option shape. */
function rowToOption(row: XpVariantIdOptionRow, fallbackAvailable: boolean): XpVariantIdOption {
  const id = coerceStringifiedFiniteId(row.id)
  return {
    id,
    code: id,
    variantCode: readString(row.code),
    name: readString(row.name),
    displayName: readString(row.displayName),
    abbreviation: readString(row.abbreviation),
    active: coerceAvailability(row.active, false),
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<XpVariantIdOptionRow, XpVariantIdOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
