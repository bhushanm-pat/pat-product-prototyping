import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { useCoercedRowList, type UseListQueryResult } from '@/backoffice/retool/shared/list'
import {
  useXpVariantIdPickerBridge,
  type XpVariantIdPickerBridge,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import {
  coerceLoyaltySystemRow,
  coerceLoyaltySystemTagOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/model/rows'
import type {
  LoyaltySystemRow,
  LoyaltySystemsFilters,
  LoyaltySystemsTagOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/model/types'

/** Public shape returned to the list view by the loyalty-systems Retool bridge. */
interface BridgeOutputs {
  rows: readonly LoyaltySystemRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  tagOptions: readonly LoyaltySystemsTagOption[]
  xpVariantCatalog: XpVariantIdPickerBridge
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: LoyaltySystemRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
}

/** Shape of the Retool-state inputs read by the loyalty-systems list bridge. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  rawTagRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Reads the loyalty-systems list inputs (rows / total / loading / error). */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ loyaltySystemsList.data }}',
    initialValue: [],
  })
  const [rawTagRows] = Retool.useStateArray({
    name: 'tagRows',
    label: 'Tag filter rows',
    description: '{{ loyaltySystemsTagsList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ loyaltySystemsCount.data && typeof loyaltySystemsCount.data.count === 'number' ? loyaltySystemsCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ loyaltySystemsList.isFetching || loyaltySystemsCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof loyaltySystemsList.error === 'string' ? loyaltySystemsList.error : (loyaltySystemsList.error && typeof loyaltySystemsList.error.message === 'string' ? loyaltySystemsList.error.message : '')) || (typeof loyaltySystemsCount.error === 'string' ? loyaltySystemsCount.error : (loyaltySystemsCount.error && typeof loyaltySystemsCount.error.message === 'string' ? loyaltySystemsCount.error.message : '')) }}",
    initialValue: '',
  })
  return {
    rawRows,
    rawTagRows,
    totalCount,
    isFetching,
    errorMessage,
  }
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
      active: '',
      testOnly: '',
      xpVariantId: '',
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
 * the `<LoyaltySystemsList>` body reads as pure UI. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useLoyaltySystemsBridge(list: UseListQueryResult<LoyaltySystemsFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const xpVariantCatalog = useXpVariantIdPickerBridge()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  const fireEditTarget = Retool.useEventCallback({ name: 'editTarget' })
  const fireAddEvent = Retool.useEventCallback({ name: 'add' })
  const bridge = useEditableListBridgeTail({
    list,
    outs,
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceLoyaltySystemRow,
    fireFetch,
    fireEditTarget,
    fireAddEvent,
    setSelectedKey: outs.setSelectedCode,
    getRowKey: (row) => row.code,
  })
  const tagOptions = useCoercedRowList(inputs.rawTagRows, coerceLoyaltySystemTagOption)
  return {
    rows: bridge.rows,
    totalCount: inputs.totalCount,
    isFetching: inputs.isFetching,
    errorMessage: bridge.errorMessage,
    tagOptions,
    xpVariantCatalog,
    fireFetch,
    openEditTarget: bridge.openEditTarget,
    fireAdd: bridge.fireAdd,
  }
}
