import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useListBridgeMirror, useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useListBridgeRows } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceQuestlineInstanceRow } from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/model/rows'
import type {
  QuestlineInstanceRow,
  QuestlineInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/model/types'

/** Output values returned from `useQuestlineInstancesBridge` to the React UI. */
interface BridgeOutputs {
  rows: readonly QuestlineInstanceRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  copyText: (value: string) => void
}

/** Raw inputs read from Retool state by `useInputState`. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Read every Retool input state plugin consumed by the list. */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ questlineInstancesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ questlineInstancesCount.data && typeof questlineInstancesCount.data.count === 'number' ? questlineInstancesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ questlineInstancesList.isFetching || questlineInstancesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof questlineInstancesList.error === 'string' ? questlineInstancesList.error : (questlineInstancesList.error && typeof questlineInstancesList.error.message === 'string' ? questlineInstancesList.error.message : '')) || (typeof questlineInstancesCount.error === 'string' ? questlineInstancesCount.error : (questlineInstancesCount.error && typeof questlineInstancesCount.error.message === 'string' ? questlineInstancesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Hidden-output setters used by `useListBridgeMirror`. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setActionOut: (next: string) => void
}

/** Declare the hidden output state plugins for filters / sort / page. */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: {
      accountId: '',
      status: '',
      type: '',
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
  return { setFiltersOut, setSortOut, setPageOut, setPageSizeOut, setActionOut }
}

/**
 * Wires the React list state up to the Retool widget — read rows /
 * total / fetching from Retool, mirror filter/sort/page output to
 * hidden state plugins, fire the `fetch` event. Read-only: no
 * editTarget / add events (questline instances have no editor surface
 * in the GameFeatures view; the per-account create/retract flow lives
 * in `AccountFeatures` and is out of scope for the demo). Mirror
 * semantics + sort-loop fix live in `useListBridgeMirror`.
 */
export function useQuestlineInstancesBridge(list: UseListQueryResult<QuestlineInstancesFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const copyBridge = useRetoolCopyBridge()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  useListBridgeMirror(list, outs, fireFetch)
  const rowState = useListBridgeRows({
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceQuestlineInstanceRow,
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
