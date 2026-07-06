/**
 * Gaming Backoffice navigation registry.
 *
 * Owns gaming feature group order, labels, view labels, defaults, and page renderer ownership.
 */

/**
 * Page renderer ownership categories for gaming feature views.
 */
export type GamingViewRenderer =
  | 'randomRewards'
  | 'chainOffers'
  | 'questLines'
  | 'loyaltyClub'
  | 'jackpots'
  | 'lotteries'
  | 'instantOffers'
  | 'tournaments'
  | 'rewardTemplates'
  | 'collectibles'
  | 'gamificationSuite'
  | 'avatars'

interface GamingNavigationItemDefinition {
  id: string
  label: string
  urlParam: string
}

interface GamingNavigationGroupDefinition {
  id: string
  label: string
  renderer: GamingViewRenderer
  items: readonly [GamingNavigationItemDefinition, ...GamingNavigationItemDefinition[]]
}

type GamingNavigationRegistry = readonly [GamingNavigationGroupDefinition, ...GamingNavigationGroupDefinition[]]

/**
 * Single source of truth for gaming Backoffice feature navigation.
 *
 * Group order matches the sidebar order. Each group owns its page renderer kind, inherited by its views.
 */
export const gamingNavigationGroups = [
  {
    id: 'random-rewards',
    label: 'Random Rewards',
    renderer: 'randomRewards',
    items: [
      { id: 'RandomRewardInstancesView', label: 'Instances', urlParam: 'randomrewardinstances' },
      { id: 'RandomRewardTemplatesView', label: 'Templates', urlParam: 'randomrewardtemplates' },
      { id: 'RandomRewardsPrizesView', label: 'Prize Tables', urlParam: 'randomrewardprizes' },
      {
        id: 'RandomRewardsThemesConfiguratorView',
        label: 'Themes Configurator',
        urlParam: 'randomrewardthemesconfigurator',
      },
    ],
  },
  {
    id: 'chain-offers',
    label: 'Chain Offers',
    renderer: 'chainOffers',
    items: [
      { id: 'ChainOffersInstancesView', label: 'Instances', urlParam: 'chainoffersinstances' },
      { id: 'ChainOffersTemplatesView', label: 'Templates', urlParam: 'chainofferstemplates' },
      { id: 'ChainOffersThemesView', label: 'Themes', urlParam: 'chainofferthemes' },
    ],
  },
  {
    id: 'instant-offers',
    label: 'Instant Offers',
    renderer: 'instantOffers',
    items: [{ id: 'InstantOfferCampaignsView', label: 'Campaigns', urlParam: 'instantoffers' }],
  },
  {
    id: 'quest-lines',
    label: 'Quest Lines',
    renderer: 'questLines',
    items: [
      { id: 'QLInstancesView', label: 'Instances', urlParam: 'qlinstances' },
      { id: 'QLTemplatesView', label: 'Templates', urlParam: 'qltemplates' },
    ],
  },
  {
    id: 'tournaments',
    label: 'Tournaments',
    renderer: 'tournaments',
    items: [
      { id: 'TournamentTemplatesView', label: 'Templates', urlParam: 'tournamenttemplates' },
      { id: 'TournamentInstancesView', label: 'Instances', urlParam: 'tournamentinstances' },
    ],
  },
  {
    id: 'loyalty-club',
    label: 'Loyalty Club',
    renderer: 'loyaltyClub',
    items: [
      { id: 'LoyaltyXPVariantsView', label: 'XP Variants', urlParam: 'loyaltyxpvariants' },
      { id: 'LoyaltySystemsView', label: 'Systems', urlParam: 'loyaltysystems' },
    ],
  },
  {
    id: 'jackpots',
    label: 'Jackpots',
    renderer: 'jackpots',
    items: [{ id: 'JackpotPreferencesView', label: 'Preferences', urlParam: 'jackpotpreferences' }],
  },
  {
    id: 'lotteries',
    label: 'Lotteries',
    renderer: 'lotteries',
    items: [
      { id: 'LotteryPlayersView', label: 'Players', urlParam: 'lotteryplayers' },
      { id: 'LotteriesView', label: 'Templates', urlParam: 'lotteries' },
      { id: 'LotteryDrawsView', label: 'Draws', urlParam: 'lotterydraws' },
      { id: 'LotteryThemesView', label: 'Themes', urlParam: 'lotterythemes' },
    ],
  },
  {
    id: 'collectibles',
    label: 'Collectibles',
    renderer: 'collectibles',
    items: [
      { id: 'CollectiblesCollectionsView', label: 'Collections', urlParam: 'collectiblescollections' },
      { id: 'CollectiblesPacksView', label: 'Packs', urlParam: 'collectiblespacks' },
      { id: 'CollectiblesPromosView', label: 'Promos', urlParam: 'collectiblesevents' },
    ],
  },
  {
    id: 'gamification-suite',
    label: 'Gamification Suite',
    renderer: 'gamificationSuite',
    items: [
      { id: 'GamificationAchievementsView', label: 'Achievements', urlParam: 'gamificationachievements' },
      { id: 'GamificationIdentityView', label: 'Profile Identity', urlParam: 'gamificationidentity' },
      { id: 'GamificationAudioView', label: 'Audio Events', urlParam: 'gamificationaudio' },
      { id: 'GamificationCollectionsView', label: 'Collection Links', urlParam: 'gamificationcollections' },
    ],
  },
  {
    id: 'avatars',
    label: 'Avatars',
    renderer: 'avatars',
    items: [{ id: 'AvatarPacksView', label: 'Packs', urlParam: 'avatars' }],
  },
  {
    id: 'reward-templates',
    label: 'Reward Templates',
    renderer: 'rewardTemplates',
    items: [{ id: 'RewardTemplatesView', label: 'Templates', urlParam: 'rewardtemplates' }],
  },
] as const satisfies GamingNavigationRegistry

type GamingNavigationGroup = (typeof gamingNavigationGroups)[number]

/**
 * Gaming feature group IDs derived from the navigation registry.
 */
export type GamingFeatureGroup = GamingNavigationGroup['id']

/**
 * Gaming feature view IDs derived from the navigation registry.
 */
export type GamingFeatureView = GamingNavigationGroup['items'][number]['id']

/**
 * Canonical compact URL param for a gaming feature view.
 */
export type GamingFeatureViewUrlParam = GamingNavigationGroup['items'][number]['urlParam']

/**
 * Canonical gaming feature view URL params derived from the navigation registry.
 */
export const gamingFeatureViewUrlParams = gamingNavigationGroups.flatMap((group) =>
  group.items.map((item) => item.urlParam),
) as readonly GamingFeatureViewUrlParam[]

/**
 * Sidebar item model derived from gaming registry items.
 */
export interface GamingSidebarItem {
  id: GamingFeatureView
  label: string
}

/**
 * Sidebar group model derived from gaming registry groups.
 */
export interface GamingSidebarGroup {
  id: GamingFeatureGroup
  label: string
  items: GamingSidebarItem[]
}

export interface GamingFeatureViewLabels {
  groupLabel: string
  itemLabel: string
}

const createViewItemMap = <Value>(
  getValue: (group: GamingNavigationGroup, item: GamingNavigationGroup['items'][number]) => Value,
): Record<GamingFeatureView, Value> =>
  Object.fromEntries(
    gamingNavigationGroups.flatMap((group) => group.items.map((item) => [item.id, getValue(group, item)])),
  ) as Record<GamingFeatureView, Value>

const createViewMap = <Value>(getValue: (group: GamingNavigationGroup) => Value): Record<GamingFeatureView, Value> =>
  createViewItemMap((group) => getValue(group))

/**
 * Default expanded gaming feature group.
 */
export const defaultGamingFeatureGroup = gamingNavigationGroups[0].id

/**
 * Default active gaming feature view.
 */
export const defaultGamingFeatureView = gamingNavigationGroups[0].items[0].id

/**
 * Sidebar-ready gaming navigation groups derived from the registry.
 */
export const gamingSidebarGroups: GamingSidebarGroup[] = gamingNavigationGroups.map((group) => ({
  id: group.id,
  label: group.label,
  items: group.items.map((item) => ({ id: item.id, label: item.label })),
}))

/**
 * Maps each gaming feature view to its parent sidebar group.
 */
export const gamingViewToGroup = createViewMap((group) => group.id)

/**
 * Maps each gaming feature view to the page renderer kind that owns it.
 */
export const gamingViewToRenderer = createViewMap((group) => group.renderer)

/**
 * Maps each gaming feature view to its canonical compact share URL param.
 */
export const gamingViewToUrlParam = createViewItemMap((_group, item) => item.urlParam)

/**
 * Maps each gaming feature view to its display labels.
 */
export const gamingViewToLabels = createViewItemMap((group, item) => ({
  groupLabel: group.label,
  itemLabel: item.label,
}))

const gamingFeatureViewIds = new Set<GamingFeatureView>(
  gamingSidebarGroups.flatMap((group) => group.items.map((item) => item.id)),
)

/**
 * Checks whether a runtime string is a known gaming feature view ID.
 *
 * @param view - Runtime view ID.
 * @returns Whether the view exists in the gaming navigation registry.
 */
export const isGamingFeatureView = (view: string): view is GamingFeatureView =>
  gamingFeatureViewIds.has(view as GamingFeatureView)

/**
 * Returns display labels for a known gaming feature view.
 *
 * @param view - Gaming feature view id.
 * @returns Parent group and item labels for the view.
 */
export function getGamingFeatureViewLabels(view: GamingFeatureView): GamingFeatureViewLabels {
  return gamingViewToLabels[view]
}
