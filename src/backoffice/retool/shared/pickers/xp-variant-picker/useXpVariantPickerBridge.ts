import { Retool } from '@tryretool/custom-component-support'
import { asStringOrNumber } from '@/backoffice/retool/shared/list'
import {
  coerceAvailability,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import type { XpVariantOption, XpVariantPickerBridge, XpVariantPickerFilter, XpVariantPickerParams } from './types'

/** Raw row shape the SQL queries deliver — permissive at the boundary so
 *  minor drift doesn't crash. Every field is runtime-checked in the
 *  coercion helper. */
interface XpVariantOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  displayName?: string | null
  abbreviation?: string | null
  iconUrlSm?: string | null
  iconUrlLg?: string | null
  xpExpirationDays?: number | null
  active?: unknown
  isAvailable?: unknown
  totalCount?: number
}

/**
 * Retool state + event bridge for the shared <XpVariantPicker>.
 *
 * Declares eight hidden Retool inputs/outputs and two events, all with
 * inline-literal names — required by the retool-ccl build-time manifest
 * scanner and the `retool-state-hook-literal-name` lint rule.
 *
 * Each host editor calls this hook once at the top of its retoolBridge
 * and passes the returned `XpVariantPickerBridge` down to every
 * <XpVariantPicker> on the page as a prop. Multiple pickers share a
 * single bridge instance — only one modal is open at a time, so there's
 * no state contention.
 */
export function useXpVariantPickerBridge(): XpVariantPickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'xpVariantPickerParams',
    label: 'XP variant picker — query params (active/q/sort/limit/offset)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'xpVariantPickerHydrateCodes',
    label: 'XP variant picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const [, setHydrateFilterState] = Retool.useStateObject({
    name: 'xpVariantPickerHydrateFilter',
    label: 'XP variant picker — hydration filter ({active})',
    inspector: 'hidden',
    initialValue: {},
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchXpVariantsSearch',
  })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateXpVariantCodes',
  })

  return useDefinedCatalogBridge<XpVariantOptionRow, XpVariantOption, XpVariantPickerFilter, XpVariantPickerParams>(
    catalogBridge,
    {
      state,
      setParamsState,
      setHydrateCodesState,
      hydrateFilter: { kind: 'object', setState: setHydrateFilterState },
      events: { fetch: onFetch, hydrate: onHydrate },
    },
  )
}

/** Read XP-variant-picker page rows, loading flags, and hydration state. */
function useRetoolState(): CatalogBridgeState<XpVariantOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'xpVariantPickerRows',
    label: 'XP variant picker — page rows',
    description: '{{ xpVariantsSearch.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'xpVariantPickerLoading',
    label: 'XP variant picker — isFetching',
    description: '{{ xpVariantsSearch.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'xpVariantPickerError',
    label: 'XP variant picker — error message',
    description: "{{ xpVariantsSearch.error ? xpVariantsSearch.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'xpVariantPickerHydrated',
    label: 'XP variant picker — hydrated codes',
    description: '{{ xpVariantsByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'xpVariantPickerHydrating',
    label: 'XP variant picker — hydrating',
    description: '{{ xpVariantsByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'xpVariantPickerHydrateError',
    label: 'XP variant picker — hydrate error message',
    description: "{{ xpVariantsByCodes.error ? xpVariantsByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<XpVariantOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<XpVariantOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool xp-variant row into a typed `XpVariantOption` for the picker. */
function rowToOption(row: XpVariantOptionRow, fallbackAvailable: boolean): XpVariantOption {
  const id = asStringOrNumber(row.id)
  return {
    id,
    code: readString(row.code),
    name: readString(row.name),
    displayName: readString(row.displayName),
    abbreviation: readString(row.abbreviation),
    iconUrlSm: typeof row.iconUrlSm === 'string' ? row.iconUrlSm : null,
    iconUrlLg: typeof row.iconUrlLg === 'string' ? row.iconUrlLg : null,
    xpExpirationDays: typeof row.xpExpirationDays === 'number' ? row.xpExpirationDays : null,
    active: coerceAvailability(row.active, false),
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<XpVariantOptionRow, XpVariantOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
