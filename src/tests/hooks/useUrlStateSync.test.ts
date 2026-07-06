import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { PRESET_IDS } from '@/app/data/presets'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useRandomRewardStore } from '@/app/stores/features/useRandomRewardStore'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useSelectedOfferStore } from '@/app/stores/offers/useSelectedOffer'
import { useFlashOfferStore } from '@/app/stores/offers/useFlashOfferStore'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { BO_CATEGORY_URL_PARAMS, type BOCategory } from '@/backoffice/config/boCategories'
import { useLayoutStore } from '@/stores/layoutStore'
import { useProfileDeepLinkStore } from '@/app/stores/profile/useProfileDeepLinkStore'
import { ACCOUNT_TARGET_SECTIONS } from '@/app/pages/NewProfilePage/lib/profileSections'
import { applyUrlParamsSync, resetUrlStateSyncForTest } from '@/hooks/useUrlStateSync'
import {
  BO_CATEGORY_IDS,
  PROFILE_SECTION_IDS,
  RIGHT_PANEL_TABS,
  getUrlParamsDocumentation,
  isBoCategoryId,
} from '@/utils/urlParams'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'

const EXPECTED_BO_CATEGORY_BY_PARAM = {
  account: 'account',
  gaming: 'gaming-features',
  payment: 'payment',
} as const satisfies Record<(typeof BO_CATEGORY_URL_PARAMS)[number], BOCategory>

function resetStores() {
  resetUrlStateSyncForTest()
  useBrandStore.setState({ activeBrandId: 'playfame' })
  useLayoutStore.setState({
    activeMode: 'fe',
    boCategory: 'account',
    selectedDeviceId: DEFAULT_DEVICE_ID,
    selectedFixedWidth: null,
    showLeftPanel: true,
    showRightPanel: false,
    viewportMode: 'device',
    rightPanelTab: 'chainoffer',
  })
  useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')
  useBoAccountNavigationStore.getState().reset()
  useBoPaymentNavigationStore.getState().setActiveView('OfferTemplateView')
  useSelectedOfferStore.getState().closeOffer()
  useRandomRewardStore.getState().clearAllRewards()
  useLotteryStore.getState().closeDialog()
  useUIStore.getState().closeDialog('dailyBonus')
  useFlashOfferStore.getState().reset()
  useChainOfferRegistry.getState().clear()
  useChainOfferRegistry.getState().resetInitFlags()
  useQuestlineRegistry.getState().clear()
  useQuestlineRegistry.getState().resetInitFlags()
  useProfileDeepLinkStore.getState().reset()
  window.history.replaceState({}, '', '/')
}

describe('applyUrlParamsSync', () => {
  beforeEach(() => {
    resetStores()
  })

  afterEach(() => {
    resetStores()
    vi.unstubAllGlobals()
  })

  it('ignores panel visibility params when backoffice mode is requested', () => {
    window.history.replaceState({}, '', '/?m=bo&lp=0&rp=1')
    applyUrlParamsSync()

    const { activeMode, showLeftPanel, showRightPanel } = useLayoutStore.getState()

    expect(activeMode).toBe('bo')
    expect(showLeftPanel).toBe(true)
    expect(showRightPanel).toBe(false)
  })

  it('sets active brand from valid brand URL param', () => {
    window.history.replaceState({}, '', '/?b=megabonanza')
    applyUrlParamsSync()

    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
  })

  it('accepts me as a mode alias for shared daily reward links', () => {
    useLayoutStore.setState({ activeMode: 'bo' })
    window.history.replaceState({}, '', '/?me=fe&b=jackpota&d=dailyreward')

    applyUrlParamsSync()

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useBrandStore.getState().activeBrandId).toBe('jackpota')
    expect(useUIStore.getState().dialogs.dailyBonus).toBe(true)
  })

  it('restores selected phone sizing from a mobile viewport URL without width', () => {
    useLayoutStore.setState({
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'desktopPreview',
    })
    window.history.replaceState({}, '', '/?vm=mobile')

    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'device',
    })
  })

  it('applies exact-width mobile viewport URLs when width is present', () => {
    window.history.replaceState({}, '', '/?w=414&vm=mobile')

    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })
  })

  it('applies every registered right-panel tab from URL params in frontend mode', () => {
    for (const tab of RIGHT_PANEL_TABS) {
      resetStores()
      window.history.replaceState({}, '', `/?m=fe&rp=${encodeURIComponent(tab)}`)
      applyUrlParamsSync()

      const { rightPanelTab, showRightPanel } = useLayoutStore.getState()

      expect(showRightPanel).toBe(true)
      expect(rightPanelTab).toBe(tab)
    }
  })

  it('keeps compact frontend panel URLs mutually exclusive', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        addEventListener: vi.fn(),
        addListener: vi.fn(),
        dispatchEvent: vi.fn(),
        matches: query === '(max-width: 920px)',
        media: query,
        removeEventListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    )
    window.history.replaceState({}, '', '/?m=fe&lp=view&rp=chainoffer')

    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: true,
    })
  })

  it('documents every registered right-panel tab id', () => {
    const docs = getUrlParamsDocumentation()
    const rightPanelSection = docs.slice(docs.indexOf('### Right Panel Tab IDs'), docs.indexOf('## Dialog Parameters'))

    for (const tab of RIGHT_PANEL_TABS) {
      expect(rightPanelSection).toContain(tab)
    }
  })

  it('applies backoffice view params to mode, default category, and gaming navigation', () => {
    window.history.replaceState({}, '', '/?bov=lotteries')
    applyUrlParamsSync()

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('LotteriesView')
  })

  it('applies every registered backoffice category URL param', () => {
    expect(BO_CATEGORY_IDS).toEqual(BO_CATEGORY_URL_PARAMS)

    for (const categoryParam of BO_CATEGORY_URL_PARAMS) {
      resetStores()
      expect(isBoCategoryId(categoryParam)).toBe(true)
      window.history.replaceState({}, '', `/?m=bo&boc=${categoryParam}`)
      applyUrlParamsSync()

      expect(useLayoutStore.getState().boCategory).toBe(EXPECTED_BO_CATEGORY_BY_PARAM[categoryParam])
    }
  })

  it('ignores route params when a Backoffice URL is requested', () => {
    useLayoutStore.setState({ currentPathname: '/' })
    window.history.replaceState({}, '', '/?m=bo&boc=payment&bop=RiskRedemptionView&r=/game/sweet-bonanza')

    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'payment',
      currentPathname: '/',
    })
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
  })

  it('deep-links to gamification suite backoffice views', () => {
    const cases = [
      ['gamificationachievements', 'GamificationAchievementsView'],
      ['avatars', 'AvatarPacksView'],
      ['tournamenttemplates', 'TournamentTemplatesView'],
      ['tournamentinstances', 'TournamentInstancesView'],
    ] as const

    for (const [param, view] of cases) {
      resetStores()
      window.history.replaceState({}, '', `/?bov=${param}`)
      applyUrlParamsSync()

      expect(useLayoutStore.getState().activeMode).toBe('bo')
      expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
      expect(useBoNavigationStore.getState().activeView).toBe(view)
    }
  })

  it('maps account tab URL params to account navigation', () => {
    window.history.replaceState({}, '', '/?boat=creator')
    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'account',
    })
    expect(useBoAccountNavigationStore.getState().activeTab).toBe('Creator')
  })

  it('maps account nested sub-tab URL params to account navigation', () => {
    window.history.replaceState({}, '', '/?boat=generalinfo&boag=Address&boai=TrustPilot')
    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'account',
    })
    expect(useBoAccountNavigationStore.getState()).toMatchObject({
      activeTab: 'GeneralInfo',
      generalInfoSubTab: 'Address',
      integrationsSubTab: 'TrustPilot',
    })
  })

  it('maps payment view URL params to payment navigation', () => {
    window.history.replaceState({}, '', '/?bop=RiskRedemptionView')
    applyUrlParamsSync()

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'payment',
    })
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
  })

  it('reapplies dialog params when the search string changes', () => {
    window.history.replaceState({}, '', '/?m=fe&d=figmachainoffer&ft=dynamic')
    applyUrlParamsSync()

    expect(useSelectedOfferStore.getState().dialogType).toBe('figmaChainOffer')

    window.history.replaceState({}, '', '/?m=fe&d=wheel&wt=figma_wheel')
    applyUrlParamsSync()

    const selectedOffer = useSelectedOfferStore.getState()
    const randomReward = useRandomRewardStore.getState()

    expect(selectedOffer.dialogType).toBeNull()
    expect(randomReward.wheelRewardId).toBe('url-wheel-figma_wheel')
    expect(randomReward.rewards.get('url-wheel-figma_wheel')?.theme).toBe('figma_wheel')
  })

  it('deep-links Jackpota classic Figma chain offers with three offers', () => {
    window.history.replaceState({}, '', '/?m=fe&b=jackpota&d=figmachainoffer&ft=classic')
    applyUrlParamsSync()

    const offer = useChainOfferRegistry.getState().items.get('url-figma-chainoffer-classic')

    expect(useBrandStore.getState().activeBrandId).toBe('jackpota')
    expect(offer?.config.visualStyle).toBe('figma')
    expect(offer?.config.items).toHaveLength(3)
  })

  it('deep-links to MegaBonanza sequential slim questline without leaving sibling popups open', () => {
    useLotteryStore.getState().openDialog()
    useUIStore.getState().openDialog('dailyBonus')
    useRandomRewardStore.setState({
      isListDialogOpen: true,
      placementRewardId: 'stale-placement',
      wheelRewardId: 'stale-wheel',
    })
    useSelectedOfferStore.getState().selectOffer('stale-offer', 'chainOffer', 'chainOffer')

    window.history.replaceState({}, '', '/?m=fe&b=megabonanza&d=sequentialslimquest')
    applyUrlParamsSync()

    const selectedOffer = useSelectedOfferStore.getState()
    const questline = useQuestlineRegistry.getState().items.get(PRESET_IDS.sequentialSlimQuest)
    const randomReward = useRandomRewardStore.getState()

    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
    expect(questline?.config.visualStyle).toBe('sequential_slim')
    expect(selectedOffer).toMatchObject({
      selectedOfferId: PRESET_IDS.sequentialSlimQuest,
      selectedOfferType: 'questline',
      dialogType: 'sequentialSlimQuest',
    })
    expect(useLotteryStore.getState().isDialogOpen).toBe(false)
    expect(useUIStore.getState().dialogs.dailyBonus).toBe(false)
    expect(randomReward).toMatchObject({
      isListDialogOpen: false,
      placementRewardId: null,
      wheelRewardId: null,
    })
  })

  it('derives profile URL section IDs from the profile account-section registry', () => {
    expect(PROFILE_SECTION_IDS).toBe(ACCOUNT_TARGET_SECTIONS)
  })

  it('applies every valid profile section param to the deep-link store', () => {
    for (const section of PROFILE_SECTION_IDS) {
      resetStores()
      window.history.replaceState({}, '', `/?section=${section}`)
      applyUrlParamsSync()

      expect(useProfileDeepLinkStore.getState().requestedSection).toBe(section)
    }
  })

  it('stores an unrecognized section value verbatim so tab-presence intent is preserved', () => {
    window.history.replaceState({}, '', '/?section=not-a-real-section')
    applyUrlParamsSync()

    // Presence (not validity) drives the Account-tab routing in ProfileTabs.
    expect(useProfileDeepLinkStore.getState().requestedSection).toBe('not-a-real-section')
  })

  it('clears requested section when the URL carries no section param', () => {
    useProfileDeepLinkStore.getState().setRequestedSection('verification-status')
    window.history.replaceState({}, '', '/?m=fe')
    applyUrlParamsSync()

    expect(useProfileDeepLinkStore.getState().requestedSection).toBeNull()
  })

  it('enables guest profile view from guest=1', () => {
    window.history.replaceState({}, '', '/?guest=1')
    applyUrlParamsSync()

    expect(useProfileDeepLinkStore.getState().isGuest).toBe(true)
  })

  it('keeps logged-in profile view for guest=0 and when guest is absent', () => {
    window.history.replaceState({}, '', '/?guest=0')
    applyUrlParamsSync()
    expect(useProfileDeepLinkStore.getState().isGuest).toBe(false)

    resetStores()
    window.history.replaceState({}, '', '/?m=fe')
    applyUrlParamsSync()
    expect(useProfileDeepLinkStore.getState().isGuest).toBe(false)
  })

  it('documents profile section and guest deep-link params', () => {
    const docs = getUrlParamsDocumentation()
    const profileSection = docs.slice(docs.indexOf('## Profile Parameters'), docs.indexOf('## Route Parameters'))

    expect(profileSection).toContain('| section |')
    expect(profileSection).toContain('| guest |')
    for (const section of PROFILE_SECTION_IDS) {
      expect(profileSection).toContain(section)
    }
  })
})
