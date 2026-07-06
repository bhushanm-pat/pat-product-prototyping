import { describe, expect, it } from 'vitest'
import {
  defaultGamingFeatureGroup,
  defaultGamingFeatureView,
  gamingFeatureViewUrlParams,
  gamingNavigationGroups,
  gamingSidebarGroups,
  gamingViewToGroup,
  gamingViewToRenderer,
} from '@/backoffice/config/gamingNavigation'
import { BO_VIEW_PARAM_TO_FEATURE_VIEW, getBoViewParamForFeatureView } from '@/backoffice/config/gamingUrlParams'
import { isBoViewId } from '@/utils/urlParams'

describe('gamingNavigation registry', () => {
  it('preserves gaming sidebar order and labels', () => {
    expect(
      gamingSidebarGroups.map((group) => ({
        id: group.id,
        label: group.label,
        items: group.items.map((item) => ({ id: item.id, label: item.label })),
      })),
    ).toEqual([
      {
        id: 'random-rewards',
        label: 'Random Rewards',
        items: [
          { id: 'RandomRewardInstancesView', label: 'Instances' },
          { id: 'RandomRewardTemplatesView', label: 'Templates' },
          { id: 'RandomRewardsPrizesView', label: 'Prize Tables' },
          { id: 'RandomRewardsThemesConfiguratorView', label: 'Themes Configurator' },
        ],
      },
      {
        id: 'chain-offers',
        label: 'Chain Offers',
        items: [
          { id: 'ChainOffersInstancesView', label: 'Instances' },
          { id: 'ChainOffersTemplatesView', label: 'Templates' },
          { id: 'ChainOffersThemesView', label: 'Themes' },
        ],
      },
      {
        id: 'instant-offers',
        label: 'Instant Offers',
        items: [{ id: 'InstantOfferCampaignsView', label: 'Campaigns' }],
      },
      {
        id: 'quest-lines',
        label: 'Quest Lines',
        items: [
          { id: 'QLInstancesView', label: 'Instances' },
          { id: 'QLTemplatesView', label: 'Templates' },
        ],
      },
      {
        id: 'tournaments',
        label: 'Tournaments',
        items: [
          { id: 'TournamentTemplatesView', label: 'Templates' },
          { id: 'TournamentInstancesView', label: 'Instances' },
        ],
      },
      {
        id: 'loyalty-club',
        label: 'Loyalty Club',
        items: [
          { id: 'LoyaltyXPVariantsView', label: 'XP Variants' },
          { id: 'LoyaltySystemsView', label: 'Systems' },
        ],
      },
      {
        id: 'jackpots',
        label: 'Jackpots',
        items: [{ id: 'JackpotPreferencesView', label: 'Preferences' }],
      },
      {
        id: 'lotteries',
        label: 'Lotteries',
        items: [
          { id: 'LotteryPlayersView', label: 'Players' },
          { id: 'LotteriesView', label: 'Templates' },
          { id: 'LotteryDrawsView', label: 'Draws' },
          { id: 'LotteryThemesView', label: 'Themes' },
        ],
      },
      {
        id: 'collectibles',
        label: 'Collectibles',
        items: [
          { id: 'CollectiblesCollectionsView', label: 'Collections' },
          { id: 'CollectiblesPacksView', label: 'Packs' },
          { id: 'CollectiblesPromosView', label: 'Promos' },
        ],
      },
      {
        id: 'gamification-suite',
        label: 'Gamification Suite',
        items: [
          { id: 'GamificationAchievementsView', label: 'Achievements' },
          { id: 'GamificationIdentityView', label: 'Profile Identity' },
          { id: 'GamificationAudioView', label: 'Audio Events' },
          { id: 'GamificationCollectionsView', label: 'Collection Links' },
        ],
      },
      {
        id: 'avatars',
        label: 'Avatars',
        items: [{ id: 'AvatarPacksView', label: 'Packs' }],
      },
      {
        id: 'reward-templates',
        label: 'Reward Templates',
        items: [{ id: 'RewardTemplatesView', label: 'Templates' }],
      },
    ])
  })

  it('derives defaults and view maps from every registry item', () => {
    const viewIds = gamingNavigationGroups.flatMap((group) => group.items.map((item) => item.id))

    expect(defaultGamingFeatureGroup).toBe('random-rewards')
    expect(defaultGamingFeatureView).toBe('RandomRewardInstancesView')
    expect(new Set(viewIds).size).toBe(viewIds.length)

    for (const group of gamingNavigationGroups) {
      for (const item of group.items) {
        expect(gamingViewToGroup[item.id]).toBe(group.id)
        expect(gamingViewToRenderer[item.id]).toBe(group.renderer)
      }
    }
  })

  it('derives canonical BO view URL params from every registry item', () => {
    const registryUrlParams = gamingNavigationGroups.flatMap((group) => group.items.map((item) => item.urlParam))

    expect(gamingFeatureViewUrlParams).toEqual(registryUrlParams)

    for (const group of gamingNavigationGroups) {
      for (const item of group.items) {
        expect(isBoViewId(item.urlParam)).toBe(true)
        expect(BO_VIEW_PARAM_TO_FEATURE_VIEW[item.urlParam]).toBe(item.id)
        expect(getBoViewParamForFeatureView(item.id)).toBe(item.urlParam)
      }
    }
  })

  it('keeps BO view URL params canonical while preserving inbound aliases', () => {
    expect(getBoViewParamForFeatureView('CollectiblesCollectionsView')).toBe('collectiblescollections')
    expect(getBoViewParamForFeatureView('CollectiblesPacksView')).toBe('collectiblespacks')
    expect(getBoViewParamForFeatureView('CollectiblesPromosView')).toBe('collectiblesevents')

    expect(gamingFeatureViewUrlParams).not.toContain('collectiblesitems')
    expect(gamingFeatureViewUrlParams).not.toContain('collectibleswizard')
    expect(gamingFeatureViewUrlParams).not.toContain('collectiblesanalytics')
    expect(isBoViewId('collectiblesitems')).toBe(true)
    expect(isBoViewId('collectibleswizard')).toBe(true)
    expect(isBoViewId('collectiblesanalytics')).toBe(true)
    expect(BO_VIEW_PARAM_TO_FEATURE_VIEW.collectiblesitems).toBe('CollectiblesCollectionsView')
    expect(BO_VIEW_PARAM_TO_FEATURE_VIEW.collectibleswizard).toBe('CollectiblesCollectionsView')
    expect(BO_VIEW_PARAM_TO_FEATURE_VIEW.collectiblesanalytics).toBe('CollectiblesCollectionsView')
    expect(BO_VIEW_PARAM_TO_FEATURE_VIEW.collectiblesevents).toBe('CollectiblesPromosView')
  })
})
