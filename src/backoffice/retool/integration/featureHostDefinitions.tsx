import type { ComponentType, ReactElement } from 'react'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { ListEditorHost, ListOnlyHost } from './RetoolListHosts'

type RetoolComponent = ComponentType

interface BaseHostDefinition<Rows> {
  selectRows: (rows: Rows) => readonly unknown[]
}

interface ListOnlyHostDefinition<Rows> extends BaseHostDefinition<Rows> {
  kind: 'list-only'
  component: RetoolComponent
  extraState?: (rows: Rows) => Record<string, unknown>
}

interface ListEditorHostDefinition<Rows> extends BaseHostDefinition<Rows> {
  kind: 'list-editor'
  listComponent: RetoolComponent
  editorComponent: RetoolComponent
  loadedStateKey: string
  getLoaded: (rows: Rows, code: string | null) => Record<string, unknown>
  getTranslationAdapter?: (code: string | null) => TranslationAdapter | null
  extraListState?: (rows: Rows) => Record<string, unknown>
  extraEditorState?: (rows: Rows) => Record<string, unknown>
}

/** Retool list/editor host contract selected by BO feature views. */
export type FeatureHostDefinition<Rows> = ListOnlyHostDefinition<Rows> | ListEditorHostDefinition<Rows>

/**
 * Adapts loaded-payload helpers that do not need the feature row collection.
 *
 * @param getLoaded - Loaded editor payload resolver by selected code.
 * @returns Host-definition compatible payload resolver.
 */
export const staticLoaded =
  (getLoaded: (code: string | null) => Record<string, unknown>) =>
  (_rows: unknown, code: string | null): Record<string, unknown> =>
    getLoaded(code)

/**
 * Selects the current view host definition with an explicit fallback.
 *
 * @param definitions - Partial map of view IDs to host contracts.
 * @param view - Active BO feature view.
 * @param fallback - Default host when the view is outside the map.
 * @returns Host definition for the active view.
 */
export const selectFeatureHostDefinition = <Rows,>(
  definitions: Partial<Record<FeatureView, FeatureHostDefinition<Rows>>>,
  view: FeatureView,
  fallback: FeatureHostDefinition<Rows>,
): FeatureHostDefinition<Rows> => definitions[view] ?? fallback

/**
 * Renders a typed host definition through the local Retool runtime bridge.
 *
 * @param definition - List-only or list-editor host definition.
 * @param sourceRows - Feature row collection used by the definition.
 * @returns Hosted Retool React element.
 */
export function renderFeatureHost<Rows>(definition: FeatureHostDefinition<Rows>, sourceRows: Rows): ReactElement {
  const rows = definition.selectRows(sourceRows)
  if (definition.kind === 'list-only') {
    return (
      <ListOnlyHost component={definition.component} rows={rows} extraState={definition.extraState?.(sourceRows)} />
    )
  }
  return (
    <ListEditorHost
      listComponent={definition.listComponent}
      editorComponent={definition.editorComponent}
      rows={rows}
      loadedStateKey={definition.loadedStateKey}
      getLoaded={(code) => definition.getLoaded(sourceRows, code)}
      getTranslationAdapter={definition.getTranslationAdapter}
      extraListState={definition.extraListState?.(sourceRows)}
      extraEditorState={definition.extraEditorState?.(sourceRows)}
    />
  )
}
