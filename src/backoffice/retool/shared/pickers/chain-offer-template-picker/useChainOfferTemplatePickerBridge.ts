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
  ChainOfferTemplateOption,
  ChainOfferTemplatePickerBridge,
  ChainOfferTemplatePickerFilter,
  ChainOfferTemplatePickerParams,
} from './types'

/** Raw row shape returned by chainOfferTemplatesPicker / chainOfferTemplatesByCodes. */
interface ChainOfferTemplateOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  displayName?: string | null
  isActive?: unknown
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + event bridge for <ChainOfferTemplatePicker>. */
export function useChainOfferTemplatePickerBridge(): ChainOfferTemplatePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'chainOfferTemplatePickerParams',
    label: 'Chain offer template picker — query params',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'chainOfferTemplatePickerHydrateCodes',
    label: 'Chain offer template picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchChainOfferTemplatePicker',
  })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateChainOfferTemplateCodes',
  })

  return useDefinedCatalogBridge<
    ChainOfferTemplateOptionRow,
    ChainOfferTemplateOption,
    ChainOfferTemplatePickerFilter,
    ChainOfferTemplatePickerParams
  >(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'none' },
    events: { fetch: onFetch, hydrate: onHydrate },
  })
}

/** Read chain-offer-template picker rows, loading flags, and hydration state. */
function useRetoolState(): CatalogBridgeState<ChainOfferTemplateOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'chainOfferTemplatePickerRows',
    label: 'Chain offer template picker — page rows',
    description: '{{ chainOfferTemplatesPicker.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'chainOfferTemplatePickerLoading',
    label: 'Chain offer template picker — isFetching',
    description: '{{ chainOfferTemplatesPicker.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'chainOfferTemplatePickerError',
    label: 'Chain offer template picker — error message',
    description: "{{ chainOfferTemplatesPicker.error ? chainOfferTemplatesPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'chainOfferTemplatePickerHydrated',
    label: 'Chain offer template picker — hydrated codes',
    description: '{{ chainOfferTemplatesByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'chainOfferTemplatePickerHydrating',
    label: 'Chain offer template picker — hydrating',
    description: '{{ chainOfferTemplatesByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'chainOfferTemplatePickerHydrateError',
    label: 'Chain offer template picker — hydrate error message',
    description: "{{ chainOfferTemplatesByCodes.error ? chainOfferTemplatesByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<ChainOfferTemplateOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<ChainOfferTemplateOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool row into a typed chain-offer-template option. */
function rowToOption(row: ChainOfferTemplateOptionRow, fallbackAvailable: boolean): ChainOfferTemplateOption {
  const code = readString(row.code)
  const name = readString(row.name)
  return {
    id: coerceStringifiedFiniteId(row.id),
    code,
    name: name.length > 0 ? name : code,
    displayName: readString(row.displayName),
    isActive: coerceAvailability(row.isActive, false),
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<ChainOfferTemplateOptionRow, ChainOfferTemplateOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
