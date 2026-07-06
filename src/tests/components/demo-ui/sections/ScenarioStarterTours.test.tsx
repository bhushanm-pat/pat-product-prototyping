import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { ScenarioStarterTours } from '@/demo-ui/components/sections/scenarios/ScenarioStarterTours'
import { useLayoutStore } from '@/stores/layoutStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('ScenarioStarterTours', () => {
  beforeEach(() => {
    stubStarterTourMediaQuery(false)
    window.history.replaceState(null, '', '/')
    useBrandStore.getState().setBrand('playfame')
    useBoAccountNavigationStore.getState().reset()
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
    useBoPaymentNavigationStore.getState().setActiveView('OfferTemplateView')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
    })
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('starts the ordered employee tour from the first app stop', () => {
    useLayoutStore.setState({
      activeMode: 'bo',
      rightPanelTab: 'lottery',
      showLeftPanel: false,
      showRightPanel: false,
    })

    render(<ScenarioStarterTours />)

    fireEvent.click(screen.getByTestId('scenario-starter-employee-tour'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().leftPanelTab).toBe('features')
    expect(useLayoutStore.getState().rightPanelTab).toBe('chainoffer')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=chainoffer&t=l')
  })

  it('opens app starter tours across the prototype feature set', () => {
    render(<ScenarioStarterTours />)

    expect(screen.getByTestId('scenario-starter-app-loyalty')).toHaveTextContent('Loyalty preview')
    expect(screen.getByTestId('scenario-starter-app-lottery')).toHaveTextContent('Lottery lab')

    fireEvent.click(screen.getByTestId('scenario-starter-app-questline'))
    expect(useLayoutStore.getState().rightPanelTab).toBe('questline')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=questline&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-app-loyalty'))
    expect(useLayoutStore.getState().rightPanelTab).toBe('loyalty')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=loyalty&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-app-lottery'))
    expect(useLayoutStore.getState().rightPanelTab).toBe('lottery')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=lottery&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-app-collectibles'))
    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=collectibles&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-app-tournaments'))
    expect(useLayoutStore.getState().rightPanelTab).toBe('tournaments')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=tournaments&t=l')
  })

  it('separates starter shortcuts into app and Backoffice groups', () => {
    render(<ScenarioStarterTours />)

    const appGroup = screen.getByTestId('scenario-starter-app-group')
    const backofficeGroup = screen.getByTestId('scenario-starter-bo-group')

    expect(screen.getByTestId('scenario-starter-jump-app')).toHaveTextContent('App labs · 8')
    expect(screen.getByTestId('scenario-starter-jump-bo')).toHaveTextContent('Backoffice · 11')
    expect(appGroup).toHaveTextContent('App labs')
    expect(appGroup).toHaveTextContent('8')
    expect(backofficeGroup).toHaveTextContent('Backoffice setup')
    expect(backofficeGroup).toHaveTextContent('11')
    expect(within(appGroup).getByTestId('scenario-starter-app-tournaments')).toHaveTextContent('Tournament lab')
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-randomrewardtemplates')).toHaveTextContent(
      'BO rewards',
    )
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-qltemplates')).toHaveTextContent('BO questlines')
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-loyaltysystems')).toHaveTextContent('BO loyalty')
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-rewardtemplates')).toHaveTextContent(
      'BO reward templates',
    )
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-collectiblescollections')).toHaveTextContent(
      'BO collectibles',
    )
    expect(within(backofficeGroup).getByTestId('scenario-starter-bo-tournamenttemplates')).toHaveTextContent(
      'BO tournaments',
    )
    expect(within(appGroup).queryByTestId('scenario-starter-bo-tournamenttemplates')).not.toBeInTheDocument()
    expect(within(backofficeGroup).queryByTestId('scenario-starter-app-tournaments')).not.toBeInTheDocument()
  })

  it('jumps to long starter groups without requiring manual scrolling first', () => {
    const scrollIntoView = vi.fn()
    const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })

    try {
      render(<ScenarioStarterTours />)

      fireEvent.click(screen.getByTestId('scenario-starter-jump-bo'))

      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    } finally {
      if (descriptor === undefined) {
        delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
      } else {
        Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', descriptor)
      }
    }
  })

  it('opens Gaming Backoffice starter tours', () => {
    render(<ScenarioStarterTours />)

    fireEvent.click(screen.getByTestId('scenario-starter-bo-chainofferstemplates'))
    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('ChainOffersTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=chainofferstemplates&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-randomrewardtemplates'))
    expect(useBoNavigationStore.getState().activeView).toBe('RandomRewardTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=randomrewardtemplates&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-qltemplates'))
    expect(useBoNavigationStore.getState().activeView).toBe('QLTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=qltemplates&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-lotteries'))
    expect(useBoNavigationStore.getState().activeView).toBe('LotteriesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=lotteries&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-loyaltysystems'))
    expect(useBoNavigationStore.getState().activeView).toBe('LoyaltySystemsView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=loyaltysystems&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-gamificationachievements'))
    expect(useBoNavigationStore.getState().activeView).toBe('GamificationAchievementsView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=gamificationachievements&m=bo&t=l')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-tournamenttemplates'))
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=tournamenttemplates&m=bo&t=l')
  })

  it('opens Account and Payment Backoffice starter tours', () => {
    render(<ScenarioStarterTours />)

    fireEvent.click(screen.getByTestId('scenario-starter-bo-account-address'))

    let params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('account')
    expect(useBoAccountNavigationStore.getState()).toMatchObject({
      activeTab: 'GeneralInfo',
      generalInfoSubTab: 'Address',
    })
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')

    fireEvent.click(screen.getByTestId('scenario-starter-bo-payment-risk-redemption'))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('payment')
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
    expect(params.get('boc')).toBe('payment')
    expect(params.get('bop')).toBe('RiskRedemptionView')
    expect(params.get('boat')).toBeNull()
    expect(params.get('boag')).toBeNull()
  })
})

function stubStarterTourMediaQuery(isCompact: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(max-width: 920px)' ? isCompact : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}
