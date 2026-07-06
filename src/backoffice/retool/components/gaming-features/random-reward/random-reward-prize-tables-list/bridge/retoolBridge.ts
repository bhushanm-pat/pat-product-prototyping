import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceRandomRewardPrizeTableRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/model/rows'
import type {
  RandomRewardPrizeTableRow,
  RandomRewardPrizeTablesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/model/types'

/** Shape returned by `useRandomRewardPrizeTablesBridge` to the list page. */
interface BridgeOutputs {
  rows: readonly RandomRewardPrizeTableRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  /** Writes the row's `code` into the hidden `selectedCode` output, then
   *  fires the `editTarget` Retool event. */
  openEditTarget: (row: RandomRewardPrizeTableRow) => void
  /** Clears the hidden `selectedCode` output, then fires the `add` event. */
  fireAdd: () => void
}

/** Aggregated read-side Retool state for the prize-tables list. */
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
    description: '{{ prizeTablesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ prizeTablesCount.data && typeof prizeTablesCount.data.count === 'number' ? prizeTablesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ prizeTablesList.isFetching || prizeTablesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof prizeTablesList.error === 'string' ? prizeTablesList.error : (prizeTablesList.error && typeof prizeTablesList.error.message === 'string' ? prizeTablesList.error.message : '')) || (typeof prizeTablesCount.error === 'string' ? prizeTablesCount.error : (prizeTablesCount.error && typeof prizeTablesCount.error.message === 'string' ? prizeTablesCount.error.message : '')) }}",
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
 * the `<RandomRewardPrizeTablesList>` body reads as pure UI. Mirror
 * semantics + sort-loop fix live in `useListBridgeMirror`.
 */
export function useRandomRewardPrizeTablesBridge(
  list: UseListQueryResult<RandomRewardPrizeTablesFilters>,
): BridgeOutputs {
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
    coerceRow: coerceRandomRewardPrizeTableRow,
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
