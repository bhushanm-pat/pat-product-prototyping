import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceRewardTemplateRow } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/rows'
import type {
  RewardTemplateRow,
  RewardTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/types'

/** Outputs returned by the list's Retool bridge — rows, fetch state, events. */
interface BridgeOutputs {
  rows: readonly RewardTemplateRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: RewardTemplateRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
  copyText: (value: string) => void
}

/** Inputs read from Retool state plugins (rows, totals, fetch state). */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
}

/** Read query rows, total count, fetching flag, and error message from Retool. */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ rewardTemplatesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ rewardTemplatesCount.data && typeof rewardTemplatesCount.data.count === 'number' ? rewardTemplatesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ rewardTemplatesList.isFetching || rewardTemplatesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof rewardTemplatesList.error === 'string' ? rewardTemplatesList.error : (rewardTemplatesList.error && typeof rewardTemplatesList.error.message === 'string' ? rewardTemplatesList.error.message : '')) || (typeof rewardTemplatesCount.error === 'string' ? rewardTemplatesCount.error : (rewardTemplatesCount.error && typeof rewardTemplatesCount.error.message === 'string' ? rewardTemplatesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Setters for hidden output state plugins consumed by Retool queries. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setSelectedCode: (next: string) => void
}

/** Declare hidden output state plugins and return their setters. */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { search: '', active: '', startDate: '', endDate: '' },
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
    initialValue: 10,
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
 * the `<RewardTemplatesList>` body reads as pure UI. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useRewardTemplatesBridge(list: UseListQueryResult<RewardTemplatesFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const copyBridge = useRetoolCopyBridge()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  const fireEditTarget = Retool.useEventCallback({ name: 'editTarget' })
  const fireAddEvent = Retool.useEventCallback({ name: 'add' })
  const bridge = useEditableListBridgeTail({
    list,
    outs,
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coerceRewardTemplateRow,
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
    copyText: copyBridge.copyText,
  }
}
