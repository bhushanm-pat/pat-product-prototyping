import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { asStringOrNumber } from '@/backoffice/retool/shared/list'
import {
  buildInitialPickerParams,
  coerceAvailability,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
  type PickerBridge,
} from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import type {
  RandomRewardOption,
  RandomRewardPickerBridge,
  RandomRewardPickerFilter,
  RandomRewardPickerParams,
} from './types'

/** Raw row shape the SQL queries deliver — permissive at the boundary so
 *  minor drift doesn't crash. Every field is runtime-checked in the coercion
 *  helper. */
interface RandomRewardOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  displayName?: string | null
  available?: unknown
  active?: unknown
  test?: unknown
  created_at?: string | null
  modified_at?: string | null
  prize_table_name?: string | null
  mini_game_theme_name?: string | null
  mini_game_type_name?: string | null
  isAvailable?: unknown
  totalCount?: number
}

/** Default initial params for a fresh picker modal open — kept local so
 *  `prefetch` can seed the catalog without going through the modal's
 *  reducer init. */
function initialParams(filter: RandomRewardPickerFilter): RandomRewardPickerParams {
  return {
    ...buildInitialPickerParams('name'),
    active: filter.active,
  }
}

/**
 * Retool state + event bridge for the shared <RandomRewardPicker>.
 *
 * Declares eight hidden Retool inputs/outputs and two events, all with
 * inline-literal names — required by the retool-ccl build-time manifest
 * scanner and the `retool-state-hook-literal-name` lint rule.
 *
 * Each host editor calls this hook once at the top of its retoolBridge and
 * passes the returned `RandomRewardPickerBridge` down to every
 * <RandomRewardPicker> on the page as a prop. Multiple pickers share a
 * single bridge instance — only one modal is open at a time, so there's no
 * state contention.
 */
export function useRandomRewardPickerBridge(): RandomRewardPickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'randomRewardPickerParams',
    label: 'Random reward picker — query params (active/q/sort/limit/offset)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'randomRewardPickerHydrateCodes',
    label: 'Random reward picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const [, setHydrateFilterState] = Retool.useStateObject({
    name: 'randomRewardPickerHydrateFilter',
    label: 'Random reward picker — hydration filter ({active})',
    inspector: 'hidden',
    initialValue: {},
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchRandomRewardTemplatesSearch',
  })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateRandomRewardCodes',
  })
  const core = useDefinedCatalogBridge<
    RandomRewardOptionRow,
    RandomRewardOption,
    RandomRewardPickerFilter,
    RandomRewardPickerParams
  >(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'object', setState: setHydrateFilterState },
    events: { fetch: onFetch, hydrate: onHydrate },
  })

  return useExtendedBridge(core)
}

/** Read random-reward-picker page rows, loading flags, and hydration state. */
function useRetoolState(): CatalogBridgeState<RandomRewardOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'randomRewardPickerRows',
    label: 'Random reward picker — page rows',
    description: '{{ randomRewardTemplatesSearch.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'randomRewardPickerLoading',
    label: 'Random reward picker — isFetching',
    description: '{{ randomRewardTemplatesSearch.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'randomRewardPickerError',
    label: 'Random reward picker — error message',
    description: "{{ randomRewardTemplatesSearch.error ? randomRewardTemplatesSearch.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'randomRewardPickerHydrated',
    label: 'Random reward picker — hydrated codes',
    description: '{{ randomRewardTemplatesByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'randomRewardPickerHydrating',
    label: 'Random reward picker — hydrating',
    description: '{{ randomRewardTemplatesByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'randomRewardPickerHydrateError',
    label: 'Random reward picker — hydrate error message',
    description: "{{ randomRewardTemplatesByCodes.error ? randomRewardTemplatesByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<RandomRewardOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<RandomRewardOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool template row into a typed `RandomRewardOption` for the picker. */
function rowToOption(row: RandomRewardOptionRow, fallbackAvailable: boolean): RandomRewardOption {
  const id = asStringOrNumber(row.id)
  const code = readString(row.code)
  const name = readString(row.name)
  return {
    id,
    code,
    name: name.length > 0 ? name : code,
    displayName: readString(row.displayName),
    available: coerceAvailability(row.available, false),
    active: coerceAvailability(row.active, false),
    test: coerceAvailability(row.test, false),
    createdAt: typeof row.created_at === 'string' ? row.created_at : undefined,
    modifiedAt: typeof row.modified_at === 'string' ? row.modified_at : undefined,
    prizeTableName: typeof row.prize_table_name === 'string' ? row.prize_table_name : undefined,
    miniGameThemeName: typeof row.mini_game_theme_name === 'string' ? row.mini_game_theme_name : undefined,
    miniGameTypeName: typeof row.mini_game_type_name === 'string' ? row.mini_game_type_name : undefined,
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

/** Extend the core bridge with a one-shot prefetch gate for the embedding toggle. */
function useExtendedBridge(
  core: PickerBridge<RandomRewardOption, RandomRewardPickerFilter, RandomRewardPickerParams>,
): RandomRewardPickerBridge {
  // Tracks whether the initial "empty catalog gate" fetch has resolved so
  // the embedding toggle can trust `totalCount === 0` as a real signal.
  // The settle is committed inside an effect so we never call setState
  // during render — fixes a latent React 18 concurrent-mode bug.
  const [hasPrefetched, setHasPrefetched] = useState(false)
  const prefetchStartedRef = useRef(false)
  const { isLoading, setParams } = core

  useEffect(() => {
    if (prefetchStartedRef.current && !isLoading && !hasPrefetched) {
      setHasPrefetched(true)
    }
  }, [isLoading, hasPrefetched])

  const prefetch = useCallback(
    (filter: RandomRewardPickerFilter) => {
      if (prefetchStartedRef.current) return
      prefetchStartedRef.current = true
      setParams(initialParams(filter))
    },
    [setParams],
  )

  return useMemo<RandomRewardPickerBridge>(
    () => ({ ...core, hasPrefetched, prefetch }),
    [core, hasPrefetched, prefetch],
  )
}

const catalogBridge = defineCatalogBridge<RandomRewardOptionRow, RandomRewardOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
