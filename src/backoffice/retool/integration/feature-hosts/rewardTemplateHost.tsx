import type { ReactElement } from 'react'
import { RewardTemplateEditor, RewardTemplatesList } from '@/backoffice/retool'
import { loadedRewardBundle, rewardTemplateRows } from '@/backoffice/retool/integration/mockData'
import {
  renderFeatureHost,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

interface RewardTemplateHostRows {
  bundles: ReturnType<typeof rewardTemplateRows>
}

const REWARD_TEMPLATE_HOST = {
  kind: 'list-editor',
  listComponent: RewardTemplatesList,
  editorComponent: RewardTemplateEditor,
  selectRows: (rows) => rows.bundles,
  loadedStateKey: 'bundle',
  getLoaded: staticLoaded(loadedRewardBundle),
} satisfies FeatureHostDefinition<RewardTemplateHostRows>

/** Retool-backed reward template page replacement. */
export function RetoolRewardTemplatesPage(): ReactElement {
  return renderFeatureHost(REWARD_TEMPLATE_HOST, { bundles: rewardTemplateRows() })
}
