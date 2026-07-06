import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import type {
  ChainOfferThemeRow,
  ChainOfferThemesFilters,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/model/types'
import { coerceChainOfferThemeRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/model/rows'

/** Outputs returned by the chain-offer themes Retool bridge. */
interface BridgeOutputs {
  rows: readonly ChainOfferThemeRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: ChainOfferThemeRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
}

/** Shape of the read-side Retool inputs for the themes list. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Read rows, total, isFetching, and error from Retool state. */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ chainOfferThemesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ chainOfferThemesCount.data && typeof chainOfferThemesCount.data.count === 'number' ? chainOfferThemesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ chainOfferThemesList.isFetching || chainOfferThemesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof chainOfferThemesList.error === 'string' ? chainOfferThemesList.error : (chainOfferThemesList.error && typeof chainOfferThemesList.error.message === 'string' ? chainOfferThemesList.error.message : '')) || (typeof chainOfferThemesCount.error === 'string' ? chainOfferThemesCount.error : (chainOfferThemesCount.error && typeof chainOfferThemesCount.error.message === 'string' ? chainOfferThemesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Setters for the hidden output Retool state used by the bridge. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setSelectedCode: (next: string) => void
}

/** Declare the hidden output state plugins and return their setters. */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { q: '' },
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
 * the `<ChainOfferThemesList>` body reads as pure UI. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useChainOfferThemesBridge(list: UseListQueryResult<ChainOfferThemesFilters>): BridgeOutputs {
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
    coerceRow: coerceChainOfferThemeRow,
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
