import { useMemo, useState, type ComponentType, type ReactElement } from 'react'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import { RetoolRuntimeProvider, type RetoolRuntimeApi } from '@/backoffice/retool/runtime/retoolRuntime'
import { RetoolTranslationProvider } from '@/backoffice/retool/integration/translation'
import { retoolCatalogState } from './mockData'
import styles from './RetoolListHosts.module.css'

type EventMap = Record<string, (api: RetoolRuntimeApi) => void>
type RetoolComponent = ComponentType

interface ListOnlyHostProps {
  component: RetoolComponent
  rows: readonly unknown[]
  extraState?: Record<string, unknown>
}

interface ListEditorHostProps {
  listComponent: RetoolComponent
  editorComponent: RetoolComponent
  rows: readonly unknown[]
  loadedStateKey: string
  getLoaded: (code: string | null) => Record<string, unknown>
  getTranslationAdapter?: (code: string | null) => TranslationAdapter | null
  extraListState?: Record<string, unknown>
  extraEditorState?: Record<string, unknown>
}

const commonListState = (rows: readonly unknown[]): Record<string, unknown> => ({
  rows,
  totalCount: rows.length,
  isFetching: false,
  errorMessage: '',
})

const getSelectedCode = (api: RetoolRuntimeApi): string | null => {
  const selected = api.getState('selectedCode')
  return typeof selected === 'string' && selected.length > 0 ? selected : null
}

const emptyEvents: EventMap = {
  fetch: () => undefined,
  copyCode: () => undefined,
}

function formatRowCount(rows: readonly unknown[]): string {
  return `${String(rows.length)} row${rows.length === 1 ? '' : 's'}`
}

function RetoolHostFrame({
  children,
  mode,
  rows,
  selectedCode,
}: {
  children: ReactElement
  mode: 'editor' | 'list'
  rows: readonly unknown[]
  selectedCode?: string | null
}): ReactElement {
  const selection = mode === 'editor' ? (selectedCode === null ? 'New draft' : selectedCode) : null

  return (
    <div className={styles.hostFrame} data-testid='retool-host-frame'>
      <div className={styles.hostMeta} data-testid='retool-host-meta'>
        <span className={styles.hostMetaPill} data-testid='retool-host-mode'>
          {mode === 'editor' ? 'Editor' : 'List'}
        </span>
        <span className={styles.hostMetaText} data-testid='retool-host-row-count'>
          {formatRowCount(rows)}
        </span>
        {selection !== null ? (
          <span className={styles.hostMetaText} data-testid='retool-host-selection'>
            {selection}
          </span>
        ) : null}
      </div>
      <div className={styles.hostBody}>{children}</div>
    </div>
  )
}

function RetoolHost({
  component: Component,
  initialState,
  events,
}: {
  component: RetoolComponent
  initialState: Record<string, unknown>
  events: EventMap
}): ReactElement {
  return (
    <RetoolRuntimeProvider initialState={initialState} events={events}>
      <Component />
    </RetoolRuntimeProvider>
  )
}

/** Hosts a Retool list component with local mock list state. */
export function ListOnlyHost({ component, rows, extraState = {} }: ListOnlyHostProps): ReactElement {
  const initialState = useMemo(() => ({ ...commonListState(rows), ...extraState }), [extraState, rows])
  return (
    <RetoolHostFrame mode='list' rows={rows}>
      <RetoolHost component={component} initialState={initialState} events={emptyEvents} />
    </RetoolHostFrame>
  )
}

/** Hosts a Retool list/editor pair using the standard BO row edit workflow. */
export function ListEditorHost({
  listComponent,
  editorComponent,
  rows,
  loadedStateKey,
  getLoaded,
  getTranslationAdapter,
  extraListState = {},
  extraEditorState = {},
}: ListEditorHostProps): ReactElement {
  const [mode, setMode] = useState<'list' | 'editor'>('list')
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const isList = mode === 'list'
  const initialState = useMemo(
    () =>
      isList
        ? { ...commonListState(rows), ...extraListState }
        : {
            requestedCode: selectedCode ?? '',
            [loadedStateKey]: getLoaded(selectedCode),
            instanceCount: 0,
            isSaving: false,
            saveError: '',
            ...retoolCatalogState(),
            ...extraEditorState,
          },
    [extraEditorState, extraListState, getLoaded, isList, loadedStateKey, rows, selectedCode],
  )
  const events = useMemo<EventMap>(
    () => ({
      ...emptyEvents,
      add: () => {
        setSelectedCode(null)
        setMode('editor')
      },
      editTarget: (api) => {
        setSelectedCode(getSelectedCode(api))
        setMode('editor')
      },
      back: () => {
        setMode('list')
      },
      cancel: () => {
        setMode('list')
      },
      save: () => {
        setMode('list')
      },
      retryLoad: () => undefined,
    }),
    [],
  )
  const editorTranslationAdapter = useMemo(
    () => (isList ? null : (getTranslationAdapter?.(selectedCode) ?? null)),
    [getTranslationAdapter, isList, selectedCode],
  )
  const host = (
    <RetoolHostFrame mode={isList ? 'list' : 'editor'} rows={rows} selectedCode={selectedCode}>
      <RetoolHost component={isList ? listComponent : editorComponent} initialState={initialState} events={events} />
    </RetoolHostFrame>
  )

  if (isList) return host
  return <RetoolTranslationProvider adapter={editorTranslationAdapter}>{host}</RetoolTranslationProvider>
}
