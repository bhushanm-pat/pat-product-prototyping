import { describe, expect, it, vi } from 'vitest'

import { useAnimationParametersStore } from '@/app/stores/core/useAnimationParametersStore'
import { useFreeRewardPreviewStore } from '@/app/stores/features/useFreeRewardPreviewStore'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { LEVEL_UP_ANIMATION_DURATION_MS, useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import { useTournamentStore } from '@/app/stores/features/useTournamentStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useQuestlineStore } from '@/app/stores/features/useQuestlineStore'
import { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'
import { DEFAULT_CHAIN_OFFER_CONFIG, useChainOfferRegistry } from '@/app/chainoffer-simulator'
import { DEFAULT_RANDOM_REWARD_CONFIG, useRandomRewardRegistry } from '@/app/randomreward-simulator'
import { DEFAULT_QUESTLINE_CONFIG, useQuestlineRegistry } from '@/app/questline-simulator'
import { useBrandStore } from '@/app/brands'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { defaultAnimationParameters } from '@/app/types/animationParameters'
import { extractCurrentSnapshot, restoreSnapshot } from '@/demo-ui/stores/scenarios/scenarioSnapshots'
import { DEFAULT_DIALOGS_SNAPSHOT } from '@/demo-ui/stores/scenarios/scenarioValidation'
import { useLayoutStore } from '@/stores/layoutStore'
import type { StoreSnapshot } from '@/demo-ui/types/scenario'

describe('scenarioSnapshots', () => {
  it('normalizes stale replay counters when restoring saved scenarios', () => {
    useUIStore.setState((state) => ({
      animation: { ...state.animation, selectedType: 'fade-slide', replayTrigger: 12 },
    }))

    restoreSnapshot(createSnapshot(-4))

    expect(useUIStore.getState().animation).toEqual({
      selectedType: 'stagger-inview',
      replayTrigger: 0,
    })
  })

  it('normalizes stale questline state ids when restoring saved scenarios', () => {
    const snapshot = createSnapshot(0)
    snapshot.questline = {
      ...snapshot.questline,
      questStates: { quest1: 'removed' as never, quest2: 'completed' },
      headerState: 'removed' as never,
      rewardsState: 'removed' as never,
      buttonState: 'removed' as never,
    }

    restoreSnapshot(snapshot)

    expect(useQuestlineStore.getState()).toMatchObject({
      questStates: { quest1: 'locked', quest2: 'completed' },
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
    })
  })

  it('strips unknown dialog keys when restoring saved scenarios', () => {
    const snapshot = createSnapshot(0)
    snapshot.ui.dialogs = {
      ...snapshot.ui.dialogs,
      chainOffer: true,
      removedDialog: true,
    } as never

    restoreSnapshot(snapshot)

    expect(useUIStore.getState().dialogs.chainOffer).toBe(true)
    expect(Object.keys(useUIStore.getState().dialogs).sort()).toEqual(Object.keys(createSnapshot(0).ui.dialogs).sort())
  })

  it('normalizes stale sidebar state when restoring saved scenarios', () => {
    const snapshot = createSnapshot(0)
    snapshot.ui.sidebar = { isOpen: 'yes' as never }

    restoreSnapshot(snapshot)

    expect(useUIStore.getState().sidebar).toEqual({ isOpen: false })
  })

  it('normalizes stale wallet balances when restoring saved scenarios', () => {
    useWalletStore.getState().setGC(50000)
    useWalletStore.getState().setSC(500)
    const snapshot = createSnapshot(0)
    snapshot.wallet = { gc: -1, sc: Number.NaN }

    restoreSnapshot(snapshot)

    expect(useWalletStore.getState()).toMatchObject({ gc: 0, sc: 0 })
  })

  it('normalizes stale wallet balances when saving scenario snapshots', () => {
    useWalletStore.setState({ gc: Number.NaN, sc: -5 })

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.wallet).toEqual({ gc: 0, sc: 0 })
  })

  it('normalizes stale UI animation state when saving scenario snapshots', () => {
    useUIStore.setState((state) => ({
      animation: { ...state.animation, selectedType: 'removed-animation' as never, replayTrigger: -1 },
      sidebar: { isOpen: 'yes' as never },
    }))

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.ui.animation).toEqual({
      selectedType: 'stagger-inview',
      replayTrigger: 0,
    })
    expect(snapshot.ui.sidebar).toEqual({ isOpen: false })
  })

  it('normalizes stale questline and animation state when saving scenario snapshots', () => {
    useQuestlineStore.setState({
      questStates: { quest1: 'removed' as never, quest2: 'completed' },
      headerState: 'removed' as never,
      rewardsState: 'removed' as never,
      buttonState: 'removed' as never,
      isAnimating: 'yes' as never,
    })
    useAnimationParametersStore.setState({
      parametersMap: {
        ...defaultAnimationParameters,
        'fade-slide': {
          ...defaultAnimationParameters['fade-slide'],
          durationScale: Number.NaN,
        },
        'removed-animation': { durationScale: Number.NaN } as never,
      },
    })

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.questline).toEqual({
      questStates: { quest1: 'locked', quest2: 'completed' },
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
      isAnimating: false,
    })
    expect(Object.keys(snapshot.animationParameters).sort()).toEqual(Object.keys(defaultAnimationParameters).sort())
    expect(snapshot.animationParameters['fade-slide'].durationScale).toBe(
      defaultAnimationParameters['fade-slide'].durationScale,
    )
  })

  it('captures and restores demo harness state for reusable tours', () => {
    useBrandStore.getState().setBrand('megabonanza')
    useLayoutStore.setState({
      activeMode: 'bo',
      accent: 'green',
      boCategory: 'gaming-features',
      leftPanelTab: 'view',
      rightPanelTab: 'lottery',
      showLeftPanel: false,
      showRightPanel: true,
      theme: 'dark',
    })
    useLayoutStore.getState().setFixedWidth(414)
    useBoNavigationStore.getState().setActiveView('ChainOffersTemplatesView')

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.harness).toMatchObject({
      brand: 'megabonanza',
      layout: {
        activeMode: 'bo',
        accent: 'green',
        boCategory: 'gaming-features',
        leftPanelTab: 'view',
        rightPanelTab: 'lottery',
        showLeftPanel: false,
        showRightPanel: true,
        theme: 'dark',
      },
      backoffice: {
        activeView: 'ChainOffersTemplatesView',
      },
      viewport: {
        mode: 'fixedWidth',
        selectedFixedWidth: 414,
      },
    })

    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      accent: 'magenta',
      boCategory: 'account',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
    })
    useLayoutStore.getState().setSelectedDevice('iphone-se')
    useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')
    window.history.replaceState(null, '', '/?m=fe&rp=chainoffer&w=320&vm=mobile')

    restoreSnapshot(snapshot)

    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      accent: 'green',
      boCategory: 'gaming-features',
      leftPanelTab: 'view',
      rightPanelTab: 'lottery',
      showLeftPanel: false,
      showRightPanel: true,
      theme: 'dark',
      viewportMode: 'fixedWidth',
      selectedFixedWidth: 414,
    })
    expect(useBoNavigationStore.getState().activeView).toBe('ChainOffersTemplatesView')
    const params = new URLSearchParams(window.location.search)
    expect(params.get('m')).toBe('bo')
    expect(params.get('b')).toBe('megabonanza')
    expect(params.get('lp')).toBe('0')
    expect(params.get('rp')).toBe('0')
    expect(params.get('t')).toBe('d')
    expect(params.get('boc')).toBe('gaming')
    expect(params.get('bov')).toBe('chainofferstemplates')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
  })

  it('captures and restores frontend route pathname for reusable tours', () => {
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      accent: 'magenta',
      boCategory: 'account',
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })
    useLayoutStore.getState().setFixedWidth(414)

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.harness?.routePathname).toBe('/game/sweet-bonanza')

    useLayoutStore.setState({
      currentPathname: '/lobby',
      leftPanelTab: 'features',
      rightPanelTab: 'questline',
    })
    window.history.replaceState(null, '', '/lobby?m=fe&lp=features&rp=questline&r=/stale&w=320&vm=mobile')

    restoreSnapshot(snapshot)

    const params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState()).toMatchObject({
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('view')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
  })

  it('keeps current viewport when restoring older harness snapshots without viewport data', () => {
    const snapshot = createSnapshot(0)
    snapshot.harness = {
      brand: 'playfame',
      layout: {
        activeMode: 'fe',
        accent: 'magenta',
        boCategory: 'account',
        leftPanelTab: 'features',
        rightPanelTab: 'questline',
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'light',
      },
      backoffice: {
        activeView: 'QLTemplatesView',
      },
    }
    useLayoutStore.getState().setFixedWidth(360)

    restoreSnapshot(snapshot)

    expect(useLayoutStore.getState()).toMatchObject({
      rightPanelTab: 'questline',
      selectedFixedWidth: 360,
      viewportMode: 'fixedWidth',
    })
  })

  it('captures and restores Account and Payment Backoffice setup state', () => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'account',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    })
    useBoAccountNavigationStore.getState().setActiveTab('GeneralInfo')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Address')
    useBoAccountNavigationStore.getState().setIntegrationsSubTab('TrustPilot')
    useBoPaymentNavigationStore.getState().setActiveView('RiskRedemptionView')

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.harness?.backoffice).toMatchObject({
      accountTab: 'GeneralInfo',
      generalInfoSubTab: 'Address',
      integrationsSubTab: 'TrustPilot',
      paymentView: 'RiskRedemptionView',
    })

    useBoAccountNavigationStore.getState().setActiveTab('Tags')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Overview')
    useBoAccountNavigationStore.getState().setIntegrationsSubTab('Zendesk')
    useBoPaymentNavigationStore.getState().setActiveView('ProviderView')
    window.history.replaceState(null, '', '/?m=bo&boc=gaming&bov=chainofferstemplates')

    restoreSnapshot(snapshot)

    expect(useBoAccountNavigationStore.getState().activeTab).toBe('GeneralInfo')
    expect(useBoAccountNavigationStore.getState().generalInfoSubTab).toBe('Address')
    expect(useBoAccountNavigationStore.getState().integrationsSubTab).toBe('TrustPilot')
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
    const params = new URLSearchParams(window.location.search)
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')
    expect(params.get('boai')).toBeNull()
    expect(params.get('bov')).toBeNull()
  })

  it('captures and restores Reward View preview state for reusable demos', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['xp_variant', 'collectible_pack', 'avatar'],
      isOpen: true,
      prizes: [
        { code: 'preset-pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'diamond' } },
        { code: 'preset-avatar', featureKey: 'avatar', data: { avatarId: 'guy-grin-00001' } },
        { code: 'preset-xp', featureKey: 'xp_variant', data: { xpAmount: 1_000, variantName: 'Stars' } },
      ],
      replayKey: 4,
    })

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.freeRewardPreview).toMatchObject({
      enabledTypes: ['xp_variant', 'collectible_pack', 'avatar'],
      isOpen: true,
    })
    expect(snapshot.freeRewardPreview?.prizes.map((prize) => prize.featureKey)).toEqual([
      'collectible_pack',
      'avatar',
      'xp_variant',
    ])

    useFreeRewardPreviewStore.setState({
      enabledTypes: FREE_REWARD_FEATURE_KEYS,
      isOpen: false,
      prizes: [],
      replayKey: 0,
    })

    restoreSnapshot(snapshot)

    expect(useFreeRewardPreviewStore.getState()).toMatchObject({
      enabledTypes: ['xp_variant', 'collectible_pack', 'avatar'],
      isOpen: true,
      replayKey: 1,
    })
    expect(useFreeRewardPreviewStore.getState().prizes.map((prize) => prize.featureKey)).toEqual([
      'collectible_pack',
      'avatar',
      'xp_variant',
    ])
  })

  it('captures and restores Tournament simulator state for reusable demos', () => {
    useTournamentStore.getState().reset()
    const code = getFirstRunningTournamentCode()
    useTournamentStore.getState().joinTournament(code)
    useTournamentStore.getState().addScore(code, 5_000)

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.tournaments?.activeTournamentCode).toBe(code)
    expect(snapshot.tournaments?.tournaments.find((tournament) => tournament.code === code)).toMatchObject({
      currentScore: 5_000,
      joined: true,
    })

    useTournamentStore.getState().reset()
    restoreSnapshot(snapshot)

    expect(useTournamentStore.getState().activeTournamentCode).toBe(code)
    expect(useTournamentStore.getState().tournaments.get(code)).toMatchObject({
      currentScore: 5_000,
      joined: true,
    })
  })

  it('captures and restores Chain Offer simulator state for reusable demos', () => {
    useChainOfferRegistry.getState().clear()
    useChainOfferRegistry.getState().create('scenario-chain', DEFAULT_CHAIN_OFFER_CONFIG, () => 0.5)
    useChainOfferRegistry.getState().markInitialized()
    useChainOfferRegistry.getState().claimItem('scenario-chain', 'item-1')

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.chainOffers).toMatchObject({ hasInitialized: true, userClearedAll: false })
    expect(snapshot.chainOffers?.offers[0]?.[1].items[0]?.status).toBe('CLAIMED')

    useChainOfferRegistry.getState().clear()
    restoreSnapshot(snapshot)

    expect(useChainOfferRegistry.getState()).toMatchObject({ hasInitialized: true, userClearedAll: false })
    expect(useChainOfferRegistry.getState().items.get('scenario-chain')?.items[0]?.status).toBe('CLAIMED')
  })

  it('captures and restores Random Reward simulator state for reusable demos', () => {
    useRandomRewardRegistry.getState().clear()
    useRandomRewardRegistry.getState().create('scenario-random', DEFAULT_RANDOM_REWARD_CONFIG)
    useRandomRewardRegistry.getState().markInitialized()
    useRandomRewardRegistry.getState().selectReward('scenario-random')
    useRandomRewardRegistry.getState().debug_expire('scenario-random')

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.randomRewards).toMatchObject({
      hasInitialized: true,
      selectedRewardId: 'scenario-random',
      userClearedAll: false,
    })
    expect(snapshot.randomRewards?.rewards[0]?.[1].status).toBe('expired')

    useRandomRewardRegistry.getState().clear()
    restoreSnapshot(snapshot)

    expect(useRandomRewardRegistry.getState()).toMatchObject({
      hasInitialized: true,
      selectedRewardId: 'scenario-random',
      userClearedAll: false,
    })
    expect(useRandomRewardRegistry.getState().items.get('scenario-random')?.status).toBe('expired')
  })

  it('captures and restores Lottery simulator state for reusable demos', () => {
    useLotteryStore.getState().reset()
    useLotteryStore.getState().earnTickets(25)
    useLotteryStore.getState().setForceWin(1)
    useLotteryStore.getState().triggerImmediatePeriodEnd()

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.lottery?.pendingDraw?.result).toMatchObject({ position: 1, type: 'won' })
    expect(snapshot.lottery?.pendingDraw).toMatchObject({ goldenTicketsUsed: 2, ticketsUsed: 25 })

    useLotteryStore.getState().reset()
    restoreSnapshot(snapshot)

    expect(useLotteryStore.getState().pendingDraw?.result).toMatchObject({ position: 1, type: 'won' })
    expect(useLotteryStore.getState()).toMatchObject({
      drawAnimationPhase: 'idle',
      isDialogOpen: false,
      isViewingDraw: false,
    })
    expect(useLotteryStore.getState().tickets.regularTickets).toBe(2)
  })

  it('captures and restores Questline simulator registry state for reusable demos', () => {
    useQuestlineRegistry.getState().clear()
    useQuestlineRegistry.getState().create('scenario-questline', DEFAULT_QUESTLINE_CONFIG, () => 0.5)
    useQuestlineRegistry.getState().markInitialized()
    useQuestlineRegistry.getState().debug_completeQuest('scenario-questline', 0)

    const snapshot = extractCurrentSnapshot()
    const expectedTarget = DEFAULT_QUESTLINE_CONFIG.quests[0].target

    expect(snapshot.questlines).toMatchObject({ hasInitialized: true, userClearedAll: false })
    expect(snapshot.questlines?.questlines[0]?.[1].quests[0]).toMatchObject({
      progressCurrent: expectedTarget,
      status: 'unclaimed',
    })

    useQuestlineRegistry.getState().clear()
    restoreSnapshot(snapshot)

    expect(useQuestlineRegistry.getState()).toMatchObject({ hasInitialized: true, userClearedAll: false })
    expect(useQuestlineRegistry.getState().items.get('scenario-questline')?.quests[0]).toMatchObject({
      progressCurrent: expectedTarget,
      status: 'unclaimed',
    })
  })

  it('captures and restores Collectibles card-pack queue state for reusable demos', () => {
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      sessionCrossings: [],
      showToast: false,
    })
    useCardPackStore.getState().addPack('gold')
    useCardPackStore.getState().addPack('diamond')

    const snapshot = extractCurrentSnapshot()

    expect(snapshot.collectibles?.cardPacks.queue.map((pack) => pack.packType)).toEqual(['gold', 'diamond'])

    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      sessionCrossings: [],
      showToast: false,
    })
    restoreSnapshot(snapshot)

    expect(useCardPackStore.getState().queue.map((pack) => pack.packType)).toEqual(['gold', 'diamond'])
    expect(useCardPackStore.getState()).toMatchObject({ activePack: null, phase: 'closed', showToast: false })
  })

  it('captures and restores Loyalty state for reusable demos', () => {
    vi.useFakeTimers()
    try {
      useLoyaltyStore.getState().reset()
      useLoyaltyStore.getState().setXP(9)
      useLoyaltyStore.getState().triggerLevelUpAnimation()

      const snapshot = extractCurrentSnapshot()

      expect(snapshot.loyalty).toMatchObject({
        isLevelingUp: true,
        previousLevelRank: 1,
        xp: 9,
      })

      useLoyaltyStore.getState().reset()
      restoreSnapshot(snapshot)

      expect(useLoyaltyStore.getState()).toMatchObject({
        isLevelingUp: true,
        previousLevelRank: 1,
        xp: 9,
      })

      vi.advanceTimersByTime(LEVEL_UP_ANIMATION_DURATION_MS)
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    } finally {
      useLoyaltyStore.getState().clearLevelingUp()
      vi.useRealTimers()
    }
  })

  it('keeps current harness state when restoring legacy app-only snapshots', () => {
    const snapshot = createSnapshot(0)

    useBrandStore.getState().setBrand('jackpota')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      rightPanelTab: 'questline',
      theme: 'dark',
    })
    useBoNavigationStore.getState().setActiveView('QLTemplatesView')

    restoreSnapshot(snapshot)

    expect(useBrandStore.getState().activeBrandId).toBe('jackpota')
    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      rightPanelTab: 'questline',
      theme: 'dark',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('QLTemplatesView')
  })
})

function createSnapshot(replayTrigger: number): StoreSnapshot {
  return {
    schemaVersion: 1,
    wallet: { gc: 10000, sc: 100 },
    ui: {
      dialogs: { ...DEFAULT_DIALOGS_SNAPSHOT },
      sidebar: { isOpen: false },
      animation: { selectedType: 'stagger-inview', replayTrigger },
    },
    questline: {
      questStates: {},
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
      isAnimating: false,
    },
    animationParameters: structuredClone(defaultAnimationParameters),
  }
}

function getFirstRunningTournamentCode(): string {
  for (const [code, tournament] of useTournamentStore.getState().tournaments) {
    if (tournament.status === 'RUNNING') return code
  }
  throw new Error('Expected a seeded running tournament')
}
