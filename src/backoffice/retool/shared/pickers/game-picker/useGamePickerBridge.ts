import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { readNullableString, readString } from '@/backoffice/retool/shared/retool'
import type { GameOption, GamePickerBridge, GamePickerParams, GamePickerScope } from './types'

/** Raw row shape the SQL queries deliver — permissive at the boundary so
 *  minor drift doesn't crash. Every field is runtime-checked in the
 *  coercion helper. */
interface GameOptionRow {
  code?: string | null
  name?: string | null
  route?: string | null
  supplierCode?: string | null
  supplierName?: string | null
  isAvailable?: unknown
  totalCount?: number
}

/**
 * Retool state + event bridge for the shared <GamePicker>.
 *
 * Declares eight hidden Retool inputs/outputs and two events, all with
 * inline-literal names — required by the retool-ccl build-time manifest
 * scanner and the `retool-state-hook-literal-name` lint rule.
 *
 * Each host editor calls this hook once at the top of its retoolBridge
 * and passes the returned `GamePickerBridge` down to every <GamePicker>
 * on the page as a prop. Multiple pickers share a single bridge instance
 * — only one modal is open at a time, so there's no state contention.
 */
export function useGamePickerBridge(): GamePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'gamePickerParams',
    label: 'Game picker — query params (scope/q/sort/limit/offset)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'gamePickerHydrateCodes',
    label: 'Game picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const [, setHydrateScopeState] = Retool.useStateString({
    name: 'gamePickerHydrateScope',
    label: 'Game picker — hydration scope',
    inspector: 'hidden',
    initialValue: 'active',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchGames' })
  const onHydrate = Retool.useEventCallback({ name: 'hydrateGameCodes' })

  return useDefinedCatalogBridge<GameOptionRow, GameOption, GamePickerScope, GamePickerParams>(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'string', setState: setHydrateScopeState },
    events: { fetch: onFetch, hydrate: onHydrate },
  })
}

/** Read the game-picker page rows, loading flags, and hydration state from Retool. */
function useRetoolState(): CatalogBridgeState<GameOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'gamePickerRows',
    label: 'Game picker — page rows',
    description: '{{ productsListSearch.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'gamePickerLoading',
    label: 'Game picker — isFetching',
    description: '{{ productsListSearch.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'gamePickerError',
    label: 'Game picker — error message',
    description: "{{ productsListSearch.error ? productsListSearch.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'gamePickerHydrated',
    label: 'Game picker — hydrated codes',
    description: '{{ productsByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'gamePickerHydrating',
    label: 'Game picker — hydrating',
    description: '{{ productsByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'gamePickerHydrateError',
    label: 'Game picker — hydrate error message',
    description: "{{ productsByCodes.error ? productsByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<GameOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<GameOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool product row into a typed `GameOption` for the picker. */
function rowToOption(row: GameOptionRow, fallbackAvailable: boolean): GameOption {
  const code = readString(row.code)
  const name = readString(row.name)
  const supplierCode = readString(row.supplierCode)
  return {
    code,
    name: name.length > 0 ? name : code,
    route: readNullableString(row.route),
    supplierCode,
    supplierName: readNullableString(row.supplierName) ?? supplierCode,
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<GameOptionRow, GameOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
