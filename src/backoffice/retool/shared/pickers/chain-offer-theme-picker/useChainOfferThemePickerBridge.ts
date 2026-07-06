import { useCallback } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  coerceNullablePgCount,
  coerceStringifiedFiniteId,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { isRecord, readString, unwrapSingleField } from '@/backoffice/retool/shared/retool'
import type {
  ChainOfferThemeOption,
  ChainOfferThemePickerBridge,
  ChainOfferThemePickerFilter,
  ChainOfferThemePickerParams,
} from './types'

/** Raw row shape returned by chainOfferThemesPicker. */
interface ChainOfferThemeOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + event bridge for <ChainOfferThemePicker>. */
export function useChainOfferThemePickerBridge(): ChainOfferThemePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'themePickerParams',
    label: 'Theme picker search params (set by React before fetch)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateIdsState] = Retool.useStateArray({
    name: 'themePickerHydrateIds',
    label: 'Theme picker hydrate-by-id list (set by React before hydrate)',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchThemes' })
  const onHydrate = Retool.useEventCallback({ name: 'hydrateThemeById' })
  const readTotalCount = useCallback(
    (row: ChainOfferThemeOptionRow) => {
      const parsed = coerceNullablePgCount(row.totalCount)
      return parsed ?? state.rows.length
    },
    [state.rows.length],
  )

  return useDefinedCatalogBridge<
    ChainOfferThemeOptionRow,
    ChainOfferThemeOption,
    ChainOfferThemePickerFilter,
    ChainOfferThemePickerParams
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

/** Read theme-picker page rows and loading/error state from Retool. */
function useRetoolState(): CatalogBridgeState<ChainOfferThemeOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'themePickerRows',
    label: 'Dynamic Figma theme picker rows',
    description: '{{ chainOfferThemesPicker.data }}',
    initialValue: [],
  })
  const [rowsObjectRaw] = Retool.useStateObject({
    name: 'themePickerRowsRaw',
    label: 'Dynamic Figma theme picker raw rows',
    description: '{{ chainOfferThemesPicker.data }}',
    inspector: 'hidden',
    initialValue: {},
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'themePickerLoading',
    label: 'Theme picker — isFetching',
    description: '{{ chainOfferThemesPicker.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'themePickerError',
    label: 'Theme picker — error message',
    description: "{{ chainOfferThemesPicker.error ? chainOfferThemesPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const rows = normalizeThemeRows(rowsRaw, rowsObjectRaw)
  return {
    rows,
    isLoading,
    errorMessage,
    hydrated: rows,
    isHydrating: isLoading,
    hydrateErrorMessage: errorMessage,
  }
}

/** Coerce one Retool row into a typed theme option. */
function rowToOption(row: ChainOfferThemeOptionRow, fallbackAvailable: boolean): ChainOfferThemeOption {
  const id = coerceStringifiedFiniteId(row.id)
  const themeCode = readString(row.code)
  const name = readString(row.name)
  return {
    id,
    code: id,
    themeCode,
    name: name.length > 0 ? name : themeCode.length > 0 ? themeCode : id,
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

/** Accept both row arrays and Retool's column-major SQL object shape. */
function normalizeThemeRows(rowsRaw: unknown, rowsObjectRaw: unknown): readonly ChainOfferThemeOptionRow[] {
  if (Array.isArray(rowsRaw) && rowsRaw.length > 0) {
    const wrapped = rowsRaw.length === 1 ? unwrapSingleField(rowsRaw[0]) : null
    if (wrapped !== null) return normalizeThemeRows(wrapped, rowsObjectRaw)
    const nestedRows = rowsRaw.length === 1 ? rowsFromColumnMajor(rowsRaw[0]) : null
    if (nestedRows !== null) return nestedRows
    return toCatalogBridgeRows<ChainOfferThemeOptionRow>(rowsRaw)
  }

  const rowsRawObjectRows = rowsFromColumnMajor(rowsRaw)
  if (rowsRawObjectRows !== null) return rowsRawObjectRows

  const wrappedRowsRaw = unwrapSingleField(rowsRaw)
  if (wrappedRowsRaw !== null) {
    return normalizeThemeRows(wrappedRowsRaw, rowsObjectRaw)
  }

  const wrappedObject = unwrapSingleField(rowsObjectRaw)
  if (wrappedObject !== null) return normalizeThemeRows(wrappedObject, {})
  const objectRows = rowsFromColumnMajor(rowsObjectRaw)
  if (objectRows !== null) return objectRows
  return Array.isArray(rowsRaw) ? toCatalogBridgeRows<ChainOfferThemeOptionRow>(rowsRaw) : []
}

/** Convert `{ id: [], code: [], ... }` query data into row objects. */
function rowsFromColumnMajor(raw: unknown): readonly ChainOfferThemeOptionRow[] | null {
  if (!isRecord(raw)) return null
  const keys = Object.keys(raw)
  if (keys.length === 0) return null
  const columns = keys.map((key) => raw[key])
  if (!columns.every(Array.isArray)) return null
  const length = Math.max(...columns.map((column) => column.length))
  return Array.from({ length }, (_value, index) => {
    const row: ChainOfferThemeOptionRow = {}
    for (const key of keys) {
      const column = raw[key]
      if (Array.isArray(column)) {
        Reflect.set(row, key, column[index])
      }
    }
    return row
  })
}

const catalogBridge = defineCatalogBridge<ChainOfferThemeOptionRow, ChainOfferThemeOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
