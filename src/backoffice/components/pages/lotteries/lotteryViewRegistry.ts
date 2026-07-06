import type { ComponentType } from 'react'

import type { FeatureView } from '@/backoffice/stores/boNavigationStore'

import { DrawsView } from './DrawsView'
import { PlayersView } from './PlayersView'
import { TemplatesView } from './TemplatesView'
import { ThemesView } from './themes/ThemesView'

const LOTTERY_VIEW_COMPONENTS: Partial<Record<FeatureView, ComponentType>> = {
  LotteryPlayersView: PlayersView,
  LotteriesView: TemplatesView,
  LotteryDrawsView: DrawsView,
  LotteryThemesView: ThemesView,
}

/** Returns the component that owns a lottery Backoffice feature view. */
export function getLotteryViewComponent(view: FeatureView): ComponentType | null {
  return LOTTERY_VIEW_COMPONENTS[view] ?? null
}
