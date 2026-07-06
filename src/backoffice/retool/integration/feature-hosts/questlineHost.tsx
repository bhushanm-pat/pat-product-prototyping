import type { ReactElement } from 'react'
import { QuestlineInstancesList, QuestlineTemplateEditor, QuestlineTemplatesList } from '@/backoffice/retool'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { questlineTranslationAdapter } from '@/backoffice/retool/integration/translationAdapters'
import { chainOfferRows, loadedQuestlineTemplate, questlineRows } from '@/backoffice/retool/integration/mockData'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

type QuestlineHostRows = ReturnType<typeof questlineRows>

const QUESTLINE_TEMPLATE_HOST = {
  kind: 'list-editor',
  listComponent: QuestlineTemplatesList,
  editorComponent: QuestlineTemplateEditor,
  selectRows: (rows) => rows.templates,
  loadedStateKey: 'loadedTemplate',
  getLoaded: staticLoaded(loadedQuestlineTemplate),
  getTranslationAdapter: questlineTranslationAdapter,
  extraEditorState: (rows) => ({
    questlineTemplates: rows.templates,
    chainOfferTemplates: chainOfferRows().templates,
  }),
} satisfies FeatureHostDefinition<QuestlineHostRows>

const QUESTLINE_HOSTS = {
  QLInstancesView: {
    kind: 'list-only',
    component: QuestlineInstancesList,
    selectRows: (rows) => rows.instances,
  },
  QLTemplatesView: QUESTLINE_TEMPLATE_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<QuestlineHostRows>>>

/** Retool-backed Quest Lines page replacement. */
export function RetoolQuestLinesPage({ view }: { view: FeatureView }): ReactElement {
  const rows = questlineRows()
  const definition = selectFeatureHostDefinition(QUESTLINE_HOSTS, view, QUESTLINE_TEMPLATE_HOST)
  return renderFeatureHost(definition, rows)
}
