import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import type { RightPanelTab } from '@/stores/layoutStore'

const BACKOFFICE_VIEW_TO_APP_TAB: Partial<Record<FeatureView, RightPanelTab>> = {
  ChainOffersInstancesView: 'chainoffer',
  ChainOffersTemplatesView: 'chainoffer',
  ChainOffersThemesView: 'chainoffer',
  CollectiblesCollectionsView: 'collectibles',
  CollectiblesPacksView: 'collectibles',
  CollectiblesPromosView: 'collectibles',
  LotteryDrawsView: 'lottery',
  LotteryPlayersView: 'lottery',
  LotteriesView: 'lottery',
  LotteryThemesView: 'lottery',
  LoyaltySystemsView: 'loyalty',
  LoyaltyXPVariantsView: 'loyalty',
  QLInstancesView: 'questline',
  QLTemplatesView: 'questline',
  RandomRewardInstancesView: 'randomreward',
  RandomRewardsPrizesView: 'randomreward',
  RandomRewardsThemesConfiguratorView: 'randomreward',
  RandomRewardTemplatesView: 'randomreward',
  RewardTemplatesView: 'freereward-preview',
  TournamentInstancesView: 'tournaments',
  TournamentTemplatesView: 'tournaments',
}

/** Returns the app simulator tab that corresponds to a BO gaming feature view. */
export function getAppTabForBackofficeView(view: FeatureView): RightPanelTab | undefined {
  return BACKOFFICE_VIEW_TO_APP_TAB[view]
}
