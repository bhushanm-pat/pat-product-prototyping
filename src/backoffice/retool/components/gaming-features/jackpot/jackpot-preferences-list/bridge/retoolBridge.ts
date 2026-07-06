import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useEditableListBridgeTail } from '@/backoffice/retool/components/gaming-features/shared/useEditableListBridgeTail'
import { coerceJackpotPreferenceRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/model/rows'
import type {
  JackpotPreferenceRow,
  JackpotPreferencesFilters,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/model/types'

/** Shape returned by `useJackpotPreferencesBridge` to the list page. */
interface BridgeOutputs {
  rows: readonly JackpotPreferenceRow[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  /** Hides the SC currency tab when the feature flag is off. */
  scTabEnabled: boolean
  /** Drives the +Add disabled state per prod's CurrentRolesConfig.RoleJackpotsEdit. */
  canEdit: boolean
  fireFetch: () => void
  /** Publishes the row id before the row-action lane is used. */
  prepareRowAction: (row: JackpotPreferenceRow) => void
  /** Writes the row's `id` into the hidden `selectedId` output and fires `editTarget`. */
  openEditTarget: (row: JackpotPreferenceRow) => void
  /** Clears the hidden `selectedId` output and fires `add`. */
  fireAdd: () => void
  copyText: (value: string) => void
}

/** Aggregated read-side Retool state for the preferences list. */
interface InputState {
  rawRows: RetoolNS.SerializableArray
  isFetching: boolean
  errorMessage: string
  scTabEnabled: boolean
  canEdit: boolean
}

/** Read every visible + hidden input the list reads from the Retool host. */
function useInputState(): InputState {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ jackpotPreferencesList.data }}',
    initialValue: [],
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ jackpotPreferencesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description:
      "{{ typeof jackpotPreferencesList.error === 'string' ? jackpotPreferencesList.error : (jackpotPreferencesList.error && typeof jackpotPreferencesList.error.message === 'string' ? jackpotPreferencesList.error.message : '') }}",
    initialValue: '',
  })
  const [scTabEnabled] = Retool.useStateBoolean({
    name: 'scTabEnabled',
    label: 'Show SC tab',
    description: 'Mocks prod FeatureFlagsFeatBit.data[jackpot-sc]. Bind to {{ configVar_jackpot_sc.value === true }}.',
    initialValue: false,
  })
  const [canEdit] = Retool.useStateBoolean({
    name: 'canEdit',
    label: 'Can edit',
    description: 'Mocks prod CurrentRolesConfig.value.RoleJackpotsEdit. Bind to {{ true }} in demo (no roles).',
    initialValue: true,
  })
  return { rawRows, isFetching, errorMessage, scTabEnabled, canEdit }
}

/** Hidden output setters: filters / sort / page / size / selectedId. */
interface OutputSetters {
  setFiltersOut: (next: RetoolNS.SerializableObject) => void
  setSortOut: (next: RetoolNS.SerializableObject) => void
  setPageOut: (next: number) => void
  setPageSizeOut: (next: number) => void
  setSelectedId: (next: string) => void
}

/** Declare hidden output state plugins and return their setters. */
function useOutputSetters(): OutputSetters {
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { currency: 'GC', showInactive: '' },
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
  const [, setSelectedId] = Retool.useStateString({
    name: 'selectedId',
    label: 'Selected row id (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    setFiltersOut,
    setSortOut,
    setPageOut,
    setPageSizeOut,
    setSelectedId,
  }
}

/**
 * Wires the React list state up to the Retool widget — read rows /
 * fetching / error / SC-tab visibility / canEdit from Retool, mirror
 * filter/sort/page output to hidden state plugins, fire `fetch` /
 * `editTarget` / `add` events. Mirror semantics + sort-loop fix live in
 * `useListBridgeMirror`.
 */
export function useJackpotPreferencesBridge(list: UseListQueryResult<JackpotPreferencesFilters>): BridgeOutputs {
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
    coerceRow: coerceJackpotPreferenceRow,
    fireFetch,
    fireEditTarget,
    fireAddEvent,
    setSelectedKey: outs.setSelectedId,
    getRowKey: (row) => String(row.id),
  })
  return {
    rows: bridge.rows,
    totalCount: bridge.rows.length,
    isFetching: inputs.isFetching,
    errorMessage: bridge.errorMessage,
    scTabEnabled: inputs.scTabEnabled,
    canEdit: inputs.canEdit,
    fireFetch,
    prepareRowAction: bridge.prepareEditTarget,
    openEditTarget: bridge.openEditTarget,
    fireAdd: bridge.fireAdd,
    copyText: copyBridge.copyText,
  }
}
