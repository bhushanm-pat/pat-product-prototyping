import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useListBridgeMirror, useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useListBridgeRows } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import type {
  ChainOfferInstanceRow,
  ChainOfferInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/model/types'
import { coerceChainOfferInstanceRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/model/rows'

/** Outputs returned by the chain-offer instances Retool bridge. */
interface BridgeOutputs {
  rows: readonly ChainOfferInstanceRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  openViewDetails: (row: ChainOfferInstanceRow) => void
  openAccount: (row: ChainOfferInstanceRow) => void
  copyText: (value: string) => void
}

/** Shape of the read-side Retool inputs for the instances list. */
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
    description: '{{ chainOfferInstancesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ chainOfferInstancesCount.data && typeof chainOfferInstancesCount.data.count === 'number' ? chainOfferInstancesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ chainOfferInstancesList.isFetching || chainOfferInstancesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof chainOfferInstancesList.error === 'string' ? chainOfferInstancesList.error : (chainOfferInstancesList.error && typeof chainOfferInstancesList.error.message === 'string' ? chainOfferInstancesList.error.message : '')) || (typeof chainOfferInstancesCount.error === 'string' ? chainOfferInstancesCount.error : (chainOfferInstancesCount.error && typeof chainOfferInstancesCount.error.message === 'string' ? chainOfferInstancesCount.error.message : '')) }}",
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
  setActionOut: (next: string) => void
  setSelectedId: (next: number) => void
  setSelectedRemoteId: (next: string) => void
}

/** Declare the hidden output state plugins and return their setters. */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: {
      accountId: '',
      status: '',
      templateId: '',
      templateName: '',
      offerCode: '',
      startDate: '',
      endDate: '',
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
  const [, setActionOut] = Retool.useStateString({
    name: 'action',
    label: 'Last list action (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  const [, setSelectedId] = Retool.useStateNumber({
    name: 'selectedId',
    label: 'Selected row id (output)',
    inspector: 'hidden',
    initialValue: 0,
  })
  const [, setSelectedRemoteId] = Retool.useStateString({
    name: 'selectedRemoteId',
    label: 'Selected account remote id (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    setFiltersOut,
    setSortOut,
    setPageOut,
    setPageSizeOut,
    setActionOut,
    setSelectedId,
    setSelectedRemoteId,
  }
}

/**
 * Wires the React list state up to the Retool widget — read rows / total /
 * fetching from Retool, mirror filter/sort/page output to hidden state
 * plugins, fire the `fetch` and `viewDetails` events. The `viewDetails`
 * row action mirrors prod's "View Details" Action on `ChainOffersInstancesTable`
 * (apps/admin/GameFeatures/src/ProductsMainContainer.rsx) — the React side
 * stashes the clicked row's numeric `id` into the hidden `selectedId`
 * output and fires `viewDetails`. The Retool app side (event-script
 * wiring + the `ChainOfferInstanceDetailsView` screen) is deferred —
 * see docs/reports/chain-offer-instance-schema.md. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useChainOfferInstancesBridge(list: UseListQueryResult<ChainOfferInstancesFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const copyBridge = useRetoolCopyBridge()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  const fireViewDetails = Retool.useEventCallback({ name: 'viewDetails' })
  const fireOpenAccount = Retool.useEventCallback({ name: 'openAccount' })
  useListBridgeMirror(list, outs, fireFetch)
  const rowState = useListBridgeRows({
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceChainOfferInstanceRow,
  })
  const openViewDetails = (row: ChainOfferInstanceRow): void => {
    outs.setSelectedId(row.id)
    fireViewDetails()
  }
  const openAccount = (row: ChainOfferInstanceRow): void => {
    outs.setSelectedRemoteId(row.remoteId ?? '')
    fireOpenAccount()
  }
  return {
    rows: rowState.rows,
    totalCount: inputs.totalCount,
    isFetching: inputs.isFetching,
    errorMessage: rowState.errorMessage,
    fireFetch,
    openViewDetails,
    openAccount,
    copyText: copyBridge.copyText,
  }
}
