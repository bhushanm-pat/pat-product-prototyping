import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  coerceNullablePgCount,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { tryParseJson } from '@/backoffice/retool/shared/json'
import { isRecord, readOneOf, readString, readStringOrNumber } from '@/backoffice/retool/shared/retool'
import type { OfferOption, OfferPickerBridge, OfferPickerFilter, OfferPickerParams, OfferType } from './types'

const OFFER_TYPES: readonly OfferType[] = [
  'one_time',
  'subscription',
  'permanent',
  'personalized',
  'weekly',
  'daily',
  'fixed_daily',
  'fixed_weekly',
  'reward',
]

/** Raw row shape the SQL queries deliver — permissive at the boundary so
 *  minor drift doesn't crash. Every field is runtime-checked in the
 *  coercion helper. */
interface OfferOptionRow {
  code?: string | null
  title?: string | null
  price?: string | number | null
  type?: OfferType | null
  active?: unknown
  isAvailable?: unknown
  totalCount?: number | string | null
}

/**
 * Retool state + event bridge for the shared <PurchaseOfferPicker>.
 *
 * Declares eight hidden Retool inputs/outputs and two events, all with
 * inline-literal names — required by the retool-ccl build-time manifest
 * scanner and the `retool-state-hook-literal-name` lint rule.
 *
 * Each host editor calls this hook once at the top of its retoolBridge and
 * passes the returned `OfferPickerBridge` down to every <PurchaseOfferPicker>
 * on the page as a prop. Multiple pickers share a single bridge instance —
 * only one modal is open at a time, so there's no state contention.
 */
export function useOfferPickerBridge(): OfferPickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'offerPickerParams',
    label: 'Offer picker — query params (type/active/q/sort/limit/offset)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'offerPickerHydrateCodes',
    label: 'Offer picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const [, setHydrateFilterState] = Retool.useStateObject({
    name: 'offerPickerHydrateFilter',
    label: 'Offer picker — hydration filter ({type, active})',
    inspector: 'hidden',
    initialValue: {},
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchOffers' })
  const onHydrate = Retool.useEventCallback({ name: 'hydrateOfferCodes' })

  return useDefinedCatalogBridge<OfferOptionRow, OfferOption, OfferPickerFilter, OfferPickerParams>(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'object', setState: setHydrateFilterState },
    events: { fetch: onFetch, hydrate: onHydrate },
  })
}

/** Read offer-picker page rows, loading flags, and hydration state from Retool. */
function useRetoolState(): CatalogBridgeState<OfferOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'offerPickerRows',
    label: 'Offer picker — page rows',
    description: '{{ offersListSearch.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'offerPickerLoading',
    label: 'Offer picker — isFetching',
    description: '{{ offersListSearch.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'offerPickerError',
    label: 'Offer picker — error message',
    description: "{{ offersListSearch.error ? offersListSearch.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'offerPickerHydrated',
    label: 'Offer picker — hydrated codes',
    description: '{{ offersByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'offerPickerHydrating',
    label: 'Offer picker — hydrating',
    description: '{{ offersByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'offerPickerHydrateError',
    label: 'Offer picker — hydrate error message',
    description: "{{ offersByCodes.error ? offersByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<OfferOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<OfferOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool offer row into a typed `OfferOption` for the picker. */
function rowToOption(row: OfferOptionRow, fallbackAvailable: boolean): OfferOption {
  return coerceOfferOptionRow(row, fallbackAvailable)
}

/** Coerce one unknown Retool offer row into a typed `OfferOption` for the picker. */
export function coerceOfferOptionRow(row: unknown, fallbackAvailable: boolean): OfferOption {
  const unwrapped = unwrapOfferRow(row)
  const code = readString(unwrapped.code)
  const title = readString(unwrapped.title)
  return {
    code,
    title: title.length > 0 ? title : code,
    price: readStringOrNumber(unwrapped.price),
    type: readOneOf(unwrapped.type, OFFER_TYPES, 'reward'),
    active: coerceAvailability(unwrapped.active, false),
    isAvailable: coerceAvailability(unwrapped.isAvailable, fallbackAvailable),
  }
}

/** Unwrap Retool `SETOF jsonb` rows when the transformer leaves the JSONB column.
 *  Malformed JSON falls back to the raw row so a single bad row never crashes
 *  the picker — `rowToOption` already runtime-checks every field. */
function unwrapOfferRow(row: unknown): Record<string, unknown> {
  const source = isRecord(row) ? row : {}
  const searchValue = source['offers_list_search']
  const hydratedValue = source['offers_by_codes']
  const value = searchValue ?? hydratedValue
  if (typeof value === 'string') {
    const parsed = tryParseJson(value)
    return isRecord(parsed) ? parsed : source
  }
  if (isRecord(value)) return value
  return source
}

/** Read the total-count value from wrapped or unwrapped Retool offer rows. */
export function readOfferTotalCount(row: unknown): number {
  const value = unwrapOfferRow(row).totalCount
  return coerceNullablePgCount(typeof value === 'string' || typeof value === 'number' ? value : null) ?? 0
}

const catalogBridge = defineCatalogBridge<OfferOptionRow, OfferOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
  readTotalCount: readOfferTotalCount,
})
