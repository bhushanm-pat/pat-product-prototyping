import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { emptyStringToNull, useCoercedRowList } from '@/backoffice/retool/shared/list'
import {
  useListBridgeMirror,
  useListEditTargetActions,
  type ListBridgeOutputSetters,
  type ListBridgeQueryState,
} from '@/backoffice/retool/shared/retool'

/** Options for the common Retool editable-list bridge tail. */
export interface EditableListBridgeTailOptions<TFilters extends object, TRow> {
  list: ListBridgeQueryState<TFilters>
  outs: ListBridgeOutputSetters
  rawRows: RetoolNS.SerializableArray
  errorMessage: string
  coerceRow: (raw: unknown) => TRow | null
  fireFetch: () => void
  fireEditTarget: () => void
  fireAddEvent: () => void
  setSelectedKey: (next: string) => void
  getRowKey: (row: TRow) => string
}

/** Shared return shape for editable Retool list bridge tails. */
export interface EditableListBridgeTail<TRow> {
  rows: readonly TRow[]
  errorMessage: string | null
  prepareEditTarget: (row: TRow) => void
  openEditTarget: (row: TRow) => void
  fireAdd: () => void
}

/** Options for shared Retool list row/error projection. */
export interface ListBridgeRowsOptions<TRow> {
  rawRows: RetoolNS.SerializableArray
  errorMessage: string
  coerceRow: (raw: unknown) => TRow | null
}

/** Shared row/error projection result for Retool list bridges. */
export interface ListBridgeRows<TRow> {
  rows: readonly TRow[]
  errorMessage: string | null
}

/**
 * Coerces Retool list rows and converts empty Retool error strings to null.
 */
export function useListBridgeRows<TRow>(options: ListBridgeRowsOptions<TRow>): ListBridgeRows<TRow> {
  const rows = useCoercedRowList(options.rawRows, options.coerceRow)
  return {
    rows,
    errorMessage: emptyStringToNull(options.errorMessage),
  }
}

/**
 * Wires the common Retool editable-list tail after a bridge has declared its
 * feature-specific state plugins and event callbacks.
 */
export function useEditableListBridgeTail<TFilters extends object, TRow>(
  options: EditableListBridgeTailOptions<TFilters, TRow>,
): EditableListBridgeTail<TRow> {
  const {
    list,
    outs,
    rawRows,
    errorMessage,
    coerceRow,
    fireFetch,
    fireEditTarget,
    fireAddEvent,
    setSelectedKey,
    getRowKey,
  } = options
  useListBridgeMirror(list, outs, fireFetch)
  const editActions = useListEditTargetActions<TRow>({
    setSelectedKey,
    fireEditTarget,
    fireAddEvent,
    getRowKey,
  })
  const rowState = useListBridgeRows({ rawRows, errorMessage, coerceRow })
  return {
    ...rowState,
    ...editActions,
  }
}
