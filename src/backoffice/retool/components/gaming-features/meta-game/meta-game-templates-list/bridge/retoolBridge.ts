import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coercePlacePuzzleTemplateRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/model/rows'
import type {
  PlacePuzzleTemplateRow,
  PlacePuzzleTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/model/types'

/** Public surface of the Place-Puzzle Templates list bridge. */
interface BridgeOutputs {
  rows: readonly PlacePuzzleTemplateRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  openEditTarget: (row: PlacePuzzleTemplateRow) => void
  fireAdd: () => void
  copyText: (value: string) => void
}

/** Read the inputs the Retool widget feeds (rows, total, loading, error). */
function useInputState(): {
  rawRows: RetoolNS.SerializableArray
  totalCount: number
  isFetching: boolean
  errorMessage: string
} {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ placePuzzleTemplatesList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description:
      "{{ placePuzzleTemplatesCount.data && typeof placePuzzleTemplatesCount.data.count === 'number' ? placePuzzleTemplatesCount.data.count : 0 }}",
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ placePuzzleTemplatesList.isFetching || placePuzzleTemplatesCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ (typeof placePuzzleTemplatesList.error === 'string' ? placePuzzleTemplatesList.error : (placePuzzleTemplatesList.error && typeof placePuzzleTemplatesList.error.message === 'string' ? placePuzzleTemplatesList.error.message : '')) || (typeof placePuzzleTemplatesCount.error === 'string' ? placePuzzleTemplatesCount.error : (placePuzzleTemplatesCount.error && typeof placePuzzleTemplatesCount.error.message === 'string' ? placePuzzleTemplatesCount.error.message : '')) }}",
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
  setSelectedCode: (next: string) => void
} {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { search: '', active: '' },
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

/** Wire the React list state to the Retool widget — read rows + signals,
 *  mirror filters/sort/page out to hidden state plugins, fire fetch /
 *  editTarget / add events. */
export function usePlacePuzzleTemplatesBridge(list: UseListQueryResult<PlacePuzzleTemplatesFilters>): BridgeOutputs {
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
    coerceRow: coercePlacePuzzleTemplateRow,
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
