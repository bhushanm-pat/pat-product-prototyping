import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceXpVariantRow } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/model/rows'
import type {
  XpVariantRow,
  XpVariantsFilters,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/model/types'

/** Public shape returned to the list view by the XP-variants Retool bridge. */
interface BridgeOutputs {
  rows: readonly XpVariantRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: XpVariantRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
}

/** Shape of the Retool-state inputs read by the XP-variants list bridge. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Reads the XP-variants list inputs (rows / total / loading / error). */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ xpVariantsAdminList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ xpVariantsAdminCount.data && typeof xpVariantsAdminCount.data.count === 'number' ? xpVariantsAdminCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ xpVariantsAdminList.isFetching || xpVariantsAdminCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof xpVariantsAdminList.error === 'string' ? xpVariantsAdminList.error : (xpVariantsAdminList.error && typeof xpVariantsAdminList.error.message === 'string' ? xpVariantsAdminList.error.message : '')) || (typeof xpVariantsAdminCount.error === 'string' ? xpVariantsAdminCount.error : (xpVariantsAdminCount.error && typeof xpVariantsAdminCount.error.message === 'string' ? xpVariantsAdminCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Hidden-output setters mirrored back to the Retool state plugins. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setSelectedCode: (next: string) => void
}

/** Declares the hidden Retool outputs (filters, sort, page, selectedCode). */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: {
      search: '',
      tagsCsv: '',
      tagsAnd: '',
      excludeTagsCsv: 'archived,test',
      excludeAnd: '',
    },
  })
  const [, setSortOut] = Retool.useStateObject({
    name: 'sort',
    label: 'Sort (output)',
    inspector: 'hidden',
    // `null` is rejected by retool-ccl's manifest scanner inside
    // `initialValue` (NullKeyword is not a valid build-time literal),
    // so `column: ''` means "no active sort" — see SortState in
    // src/shared/list/types.ts and the no-null-in-retool-state-initial
    // ESLint rule.
    initialValue: { column: '', dir: 'desc' },
  })
  const [, setPageOut] = Retool.useStateNumber({
    name: 'page',
    label: 'Page (output)',
    inspector: 'hidden',
    initialValue: 0,
  })
  const [, setPageSizeOut] = Retool.useStateNumber({
    name: 'pageSize',
    label: 'Page size (output)',
    inspector: 'hidden',
    initialValue: 50,
  })
  const [, setSelectedCode] = Retool.useStateString({
    name: 'selectedCode',
    label: 'Selected row code (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    setFiltersOut,
    setSortOut,
    setPageOut,
    setPageSizeOut,
    setSelectedCode,
  }
}

/**
 * Wires the React list state up to the Retool widget — read rows / total /
 * fetching from Retool, mirror filter/sort/page output to hidden state
 * plugins, fire `fetch` / `editTarget` / `add` events. Stays in this file so
 * the `<XpVariantsList>` body reads as pure UI. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useXpVariantsBridge(list: UseListQueryResult<XpVariantsFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  const fireEditTarget = Retool.useEventCallback({ name: 'editTarget' })
  const fireAddEvent = Retool.useEventCallback({ name: 'add' })
  const bridge = useEditableListBridgeTail({
    list,
    outs,
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceXpVariantRow,
    fireFetch,
    fireEditTarget,
    fireAddEvent,
    setSelectedKey: outs.setSelectedCode,
    getRowKey: (row) => row.code,
  })
  return {
    rows: bridge.rows,
    totalCount: inputs.totalCount,
    isFetching: inputs.isFetching,
    errorMessage: bridge.errorMessage,
    fireFetch,
    openEditTarget: bridge.openEditTarget,
    fireAdd: bridge.fireAdd,
  }
}
