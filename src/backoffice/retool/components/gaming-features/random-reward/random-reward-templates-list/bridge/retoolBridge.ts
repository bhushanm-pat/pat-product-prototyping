import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceRandomRewardTemplateRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/model/rows'
import type {
  RandomRewardTemplateRow,
  RandomRewardTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/model/types'

/** Shape returned by `useRandomRewardTemplatesBridge` to the list page. */
interface BridgeOutputs {
  rows: readonly RandomRewardTemplateRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: RandomRewardTemplateRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
  copyText: (value: string) => void
}

/** Aggregated read-side Retool state for the templates list. */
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
    description: '{{ randomRewardTemplatesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ randomRewardTemplatesCount.data && typeof randomRewardTemplatesCount.data.count === 'number' ? randomRewardTemplatesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ randomRewardTemplatesList.isFetching || randomRewardTemplatesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof randomRewardTemplatesList.error === 'string' ? randomRewardTemplatesList.error : (randomRewardTemplatesList.error && typeof randomRewardTemplatesList.error.message === 'string' ? randomRewardTemplatesList.error.message : '')) || (typeof randomRewardTemplatesCount.error === 'string' ? randomRewardTemplatesCount.error : (randomRewardTemplatesCount.error && typeof randomRewardTemplatesCount.error.message === 'string' ? randomRewardTemplatesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Hidden output setters for filters / sort / page / size / selectedCode. */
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
    initialValue: {
      search: '',
      offerCode: '',
      active: '',
      test: '',
      available: '',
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
 * the `<RandomRewardTemplatesList>` body reads as pure UI. Mirror semantics +
 * sort-loop fix live in `useListBridgeMirror`.
 */
export function useRandomRewardTemplatesBridge(list: UseListQueryResult<RandomRewardTemplatesFilters>): BridgeOutputs {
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
    coerceRow: coerceRandomRewardTemplateRow,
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
