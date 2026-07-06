import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useListBridgeMirror } from '@/backoffice/retool/shared/retool'
import { useListBridgeRows } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coercePlacePuzzleInstanceRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/model/rows'
import type {
  PlacePuzzleInstanceRow,
  PlacePuzzleInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/model/types'

/** Public surface of the place-puzzle (Meta Game) instances bridge. */
interface BridgeOutputs {
  rows: readonly PlacePuzzleInstanceRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
}

/** Read the Retool widget inputs (rows + paging signals + error). */
function useInputState(): {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
} {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ placePuzzleInstancesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ placePuzzleInstancesCount.data && typeof placePuzzleInstancesCount.data.count === 'number' ? placePuzzleInstancesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ placePuzzleInstancesList.isFetching || placePuzzleInstancesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof placePuzzleInstancesList.error === 'string' ? placePuzzleInstancesList.error : (placePuzzleInstancesList.error && typeof placePuzzleInstancesList.error.message === 'string' ? placePuzzleInstancesList.error.message : '')) || (typeof placePuzzleInstancesCount.error === 'string' ? placePuzzleInstancesCount.error : (placePuzzleInstancesCount.error && typeof placePuzzleInstancesCount.error.message === 'string' ? placePuzzleInstancesCount.error.message : '')) }}",
    initialValue: '',
  })
  return { rawRows, totalCount, isFetching, errorMessage }
}

/** Hidden-output setters mirrored back to Retool state plugins. */
function useOutputSetters(): {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setActionOut: (next: string) => void
} {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { search: '', status: 'all' },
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
  return {
    setFiltersOut,
    setSortOut,
    setPageOut,
    setPageSizeOut,
    setActionOut,
  }
}

/** Bridge wires the React list state to the Retool widget. */
export function usePlacePuzzleInstancesBridge(list: UseListQueryResult<PlacePuzzleInstancesFilters>): BridgeOutputs {
  const inputs = useInputState()
  const outs = useOutputSetters()
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  Retool.useEventCallback({ name: 'deleteInstance' })
  Retool.useEventCallback({ name: 'copyCode' })
  useListBridgeMirror(list, outs, fireFetch)
  const rowState = useListBridgeRows({
    rawRows: inputs.rawRows,
    errorMessage: inputs.errorMessage,
    coerceRow: coercePlacePuzzleInstanceRow,
  })
  return {
    rows: rowState.rows,
    totalCount: inputs.totalCount,
    isFetching: inputs.isFetching,
    errorMessage: rowState.errorMessage,
    fireFetch,
  }
}
