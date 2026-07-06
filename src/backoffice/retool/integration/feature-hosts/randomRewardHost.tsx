import type { ReactElement } from 'react'
import {
  PrizeTableEditor,
  RandomRewardInstancesList,
  RandomRewardPrizeTablesList,
  RandomRewardTemplateEditor,
  RandomRewardTemplatesList,
  RandomRewardThemeEditor,
  RandomRewardThemesList,
} from '@/backoffice/retool'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  randomRewardTemplateTranslationAdapter,
  randomRewardThemeTranslationAdapter,
} from '@/backoffice/retool/integration/translationAdapters'
import {
  loadedPrizeTable,
  loadedRandomRewardTemplate,
  loadedRandomRewardTheme,
  randomRewardRows,
} from '@/backoffice/retool/integration/mockData'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

type RandomRewardHostRows = ReturnType<typeof randomRewardRows>

const RANDOM_REWARD_THEME_HOST = {
  kind: 'list-editor',
  listComponent: RandomRewardThemesList,
  editorComponent: RandomRewardThemeEditor,
  selectRows: (rows) => rows.themes,
  loadedStateKey: 'loadedTheme',
  getLoaded: staticLoaded(loadedRandomRewardTheme),
  getTranslationAdapter: randomRewardThemeTranslationAdapter,
} satisfies FeatureHostDefinition<RandomRewardHostRows>

const RANDOM_REWARD_HOSTS = {
  RandomRewardInstancesView: {
    kind: 'list-only',
    component: RandomRewardInstancesList,
    selectRows: (rows) => rows.instances,
  },
  RandomRewardTemplatesView: {
    kind: 'list-editor',
    listComponent: RandomRewardTemplatesList,
    editorComponent: RandomRewardTemplateEditor,
    selectRows: (rows) => rows.templates,
    loadedStateKey: 'loadedTemplate',
    getLoaded: staticLoaded(loadedRandomRewardTemplate),
    getTranslationAdapter: randomRewardTemplateTranslationAdapter,
  },
  RandomRewardsPrizesView: {
    kind: 'list-editor',
    listComponent: RandomRewardPrizeTablesList,
    editorComponent: PrizeTableEditor,
    selectRows: (rows) => rows.prizeTables,
    loadedStateKey: 'loadedPrizeTable',
    getLoaded: staticLoaded(loadedPrizeTable),
  },
  RandomRewardsThemesConfiguratorView: RANDOM_REWARD_THEME_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<RandomRewardHostRows>>>

/** Retool-backed Random Rewards page replacement. */
export function RetoolRandomRewardsPage({ view }: { view: FeatureView }): ReactElement {
  const rows = randomRewardRows()
  const definition = selectFeatureHostDefinition(RANDOM_REWARD_HOSTS, view, RANDOM_REWARD_THEME_HOST)
  return renderFeatureHost(definition, rows)
}
