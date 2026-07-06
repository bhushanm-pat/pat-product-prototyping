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
  RandomRewardPrizeTableOption,
  RandomRewardPrizeTablePickerBridge,
  RandomRewardPrizeTablePickerFilter,
  RandomRewardPrizeTablePickerParams,
} from './types'

/** Permissive SQL boundary row for prize tables. */
interface RandomRewardPrizeTableOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + event bridge for <RandomRewardPrizeTablePicker>. */
export function useRandomRewardPrizeTablePickerBridge(): RandomRewardPrizeTablePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'prizeTablePickerParams',
    label: 'Prize-table picker — query params',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateIdsState] = Retool.useStateArray({
    name: 'prizeTablePickerHydrateIds',
    label: 'Prize-table picker — hydrate id list',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPrizeTables' })
  const onHydrate = Retool.useEventCallback({ name: 'hydratePrizeTableIds' })
  const readTotalCount = useCallback(
    (row: RandomRewardPrizeTableOptionRow) => coerceNullablePgCount(row.totalCount) ?? state.rows.length,
    [state.rows.length],
  )

  return useDefinedCatalogBridge<
    RandomRewardPrizeTableOptionRow,
    RandomRewardPrizeTableOption,
    RandomRewardPrizeTablePickerFilter,
    RandomRewardPrizeTablePickerParams
  >(
    { ...catalogBridge, readTotalCount },
    {
      state,
      setParamsState,
      setHydrateCodesState: setHydrateIdsState,
      hydrateFilter: { kind: 'none' },
      events: { fetch: onFetch, hydrate: onHydrate },
    },
  )
}

/** Read prize-table-picker rows and status from the RandomRewardTemplateEditor host. */
function useRetoolState(): CatalogBridgeState<RandomRewardPrizeTableOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'prizeTables',
    label: 'Prize tables',
    description: '{{ prizeTablesPicker.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'prizeTablesLoading',
    label: 'Prize tables — isFetching',
    description: '{{ prizeTablesPicker.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'prizeTablesError',
    label: 'Prize tables — error message',
    description: "{{ prizeTablesPicker.error ? prizeTablesPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'prizeTablePickerHydrated',
    label: 'Prize-table picker — hydrated ids',
    description: '{{ prizeTablesByIds.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'prizeTablePickerHydrating',
    label: 'Prize-table picker — hydrating',
    description: '{{ prizeTablesByIds.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'prizeTablePickerHydrateError',
    label: 'Prize-table picker — hydrate error message',
    description: "{{ prizeTablesByIds.error ? prizeTablesByIds.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<RandomRewardPrizeTableOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<RandomRewardPrizeTableOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one SQL row into picker option shape. */
function rowToOption(row: RandomRewardPrizeTableOptionRow, fallbackAvailable: boolean): RandomRewardPrizeTableOption {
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

const catalogBridge = defineCatalogBridge<RandomRewardPrizeTableOptionRow, RandomRewardPrizeTableOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
