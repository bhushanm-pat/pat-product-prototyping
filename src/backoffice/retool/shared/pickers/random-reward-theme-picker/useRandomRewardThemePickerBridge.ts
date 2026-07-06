import { useCallback } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  coerceNullablePgCount,
  coercePositiveIntegerId,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import type {
  RandomRewardThemeOption,
  RandomRewardThemePickerBridge,
  RandomRewardThemePickerFilter,
  RandomRewardThemePickerParams,
} from './types'

/** Permissive SQL boundary row for mini-game themes. */
interface RandomRewardThemeOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + event bridge for <RandomRewardThemePicker>. */
export function useRandomRewardThemePickerBridge(): RandomRewardThemePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'miniGameThemePickerParams',
    label: 'Mini-game theme picker — query params',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateIdsState] = Retool.useStateArray({
    name: 'miniGameThemePickerHydrateIds',
    label: 'Mini-game theme picker — hydrate id list',
    inspector: 'hidden',
    initialValue: [],
  })
  const [, setHydrateFilterState] = Retool.useStateObject({
    name: 'miniGameThemePickerHydrateFilter',
    label: 'Mini-game theme picker — hydrate filter',
    inspector: 'hidden',
    initialValue: {},
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchMiniGameThemes' })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateMiniGameThemeIds',
  })
  const readTotalCount = useCallback(
    (row: RandomRewardThemeOptionRow) => coerceNullablePgCount(row.totalCount) ?? state.rows.length,
    [state.rows.length],
  )

  return useDefinedCatalogBridge<
    RandomRewardThemeOptionRow,
    RandomRewardThemeOption,
    RandomRewardThemePickerFilter,
    RandomRewardThemePickerParams
  >(
    { ...catalogBridge, readTotalCount },
    {
      state,
      setParamsState,
      setHydrateCodesState: setHydrateIdsState,
      hydrateFilter: { kind: 'object', setState: setHydrateFilterState },
      events: { fetch: onFetch, hydrate: onHydrate },
    },
  )
}

/** Read theme-picker rows and status from the RandomRewardTemplateEditor host. */
function useRetoolState(): CatalogBridgeState<RandomRewardThemeOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'miniGameThemes',
    label: 'Mini game themes',
    description: '{{ miniGameThemesForTemplateList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'miniGameThemesLoading',
    label: 'Mini game themes — isFetching',
    description: '{{ miniGameThemesForTemplateList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'miniGameThemesError',
    label: 'Mini game themes — error message',
    description: "{{ miniGameThemesForTemplateList.error ? miniGameThemesForTemplateList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'miniGameThemePickerHydrated',
    label: 'Mini-game theme picker — hydrated ids',
    description: '{{ miniGameThemesByIds.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'miniGameThemePickerHydrating',
    label: 'Mini-game theme picker — hydrating',
    description: '{{ miniGameThemesByIds.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'miniGameThemePickerHydrateError',
    label: 'Mini-game theme picker — hydrate error message',
    description: "{{ miniGameThemesByIds.error ? miniGameThemesByIds.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<RandomRewardThemeOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<RandomRewardThemeOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one SQL row into picker option shape. */
function rowToOption(row: RandomRewardThemeOptionRow, fallbackAvailable: boolean): RandomRewardThemeOption {
  const id = coercePositiveIntegerId(row.id)
  const catalogCode = readString(row.code)
  const name = readString(row.name)
  return {
    id,
    code: id > 0 ? String(id) : '',
    catalogCode,
    name: name.length > 0 ? name : catalogCode,
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<RandomRewardThemeOptionRow, RandomRewardThemeOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
