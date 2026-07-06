import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useListBridgeMirror, useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useListBridgeRows } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceRandomRewardInstanceRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/model/rows'
import type {
  RandomRewardInstanceRow,
  RandomRewardInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/model/types'

/** Shape returned by `useRandomRewardInstancesBridge` to the list page. */
interface BridgeOutputs {
  rows: readonly RandomRewardInstanceRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  copyText: (value: string) => void
}

/** Aggregated read-side Retool state for the random-reward instances list. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Read all input state plugins consumed by the list page in one hook. */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ randomRewardInstancesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ randomRewardInstancesCount.data && typeof randomRewardInstancesCount.data.count === 'number' ? randomRewardInstancesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ randomRewardInstancesList.isFetching || randomRewardInstancesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof randomRewardInstancesList.error === 'string' ? randomRewardInstancesList.error : (randomRewardInstancesList.error && typeof randomRewardInstancesList.error.message === 'string' ? randomRewardInstancesList.error.message : '')) || (typeof randomRewardInstancesCount.error === 'string' ? randomRewardInstancesCount.error : (randomRewardInstancesCount.error && typeof randomRewardInstancesCount.error.message === 'string' ? randomRewardInstancesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Hidden output setters for filters / sort / page / pageSize state. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setActionOut: (next: string) => void
}

/** Declare hidden output state plugins and return their setters. */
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
    initialValue: 10,
  })
  const [, setActionOut] = Retool.useStateString({
    name: 'action',
    label: 'Last list action (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  return { setFiltersOut, setSortOut, setPageOut, setPageSizeOut, setActionOut }
}

/**
 * Wires the React list state up to the Retool widget — read rows /
 * total / fetching from Retool, mirror filter/sort/page output to
 * hidden state plugins, fire the `fetch` event. Read-only: no
 * editTarget / add events (random-reward instances are issued by the
 * service, not user-creatable from prod's GameFeatures view). Mirror
 * semantics + sort-loop fix live in `useListBridgeMirror`.
 */
export function useRandomRewardInstancesBridge(list: UseListQueryResult<RandomRewardInstancesFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const copyBridge = useRetoolCopyBridge()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  useListBridgeMirror(list, outs, fireFetch)
  const rowState = useListBridgeRows({
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceRandomRewardInstanceRow,
  })
  return {
    rows: rowState.rows,
    totalCount: inputs.totalCount,
    isFetching: inputs.isFetching,
    errorMessage: rowState.errorMessage,
    fireFetch,
    copyText: copyBridge.copyText,
  }
}
