import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { EditorLeftPanel } from '@/demo-ui/components/layout/EditorLeftPanel'
import { EditorRightPanel } from '@/demo-ui/components/layout/EditorRightPanel'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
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

vi.mock('@/demo-ui/components/sections/chainoffer-simulator', () => ({
  ChainOfferSimulatorSection: () => <div data-testid='mock-chainoffer-section' />,
}))

vi.mock('@/demo-ui/components/sections/questline-simulator', () => ({
  QuestlineSimulatorSection: () => <div data-testid='mock-questline-section' />,
}))

vi.mock('@/demo-ui/components/sections/randomreward-simulator', () => ({
  RandomRewardSimulatorSection: () => <div data-testid='mock-randomreward-section' />,
}))

vi.mock('@/demo-ui/components/sections/LoyaltySection', () => ({
  LoyaltySection: () => <div data-testid='mock-loyalty-section' />,
}))

vi.mock('@/demo-ui/components/sections/LotterySimulatorSection', () => ({
  LotterySimulatorSection: () => <div data-testid='mock-lottery-section' />,
}))

vi.mock('@/demo-ui/components/sections/free-reward-preview', () => ({
  FreeRewardPreviewSection: () => <div data-testid='mock-free-reward-preview-section' />,
}))

vi.mock('@/demo-ui/components/sections/tournament-simulator', () => ({
  TournamentSimulatorSection: () => <div data-testid='mock-tournament-section' />,
}))

vi.mock('@/demo-ui/components/sections/collectible-simulator', () => ({
  CollectibleSimulatorSection: () => <div data-testid='mock-collectible-section' />,
}))

describe('Editor side panels', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
    useScenarioStore.getState().clearAll()
    useBrandStore.getState().setBrand('playfame')
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
    useLayoutStore.setState({
      activeMode: 'bo',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      theme: 'light',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps BO placeholders readable while hiding decorative icons', () => {
    render(
      <>
        <EditorLeftPanel />
        <EditorRightPanel />
      </>,
    )

    expect(screen.getByText('BO Controls')).toBeInTheDocument()
    expect(screen.getByText('BO Data')).toBeInTheDocument()
    expect(screen.getByTestId('bo-left-placeholder-icon')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('bo-right-placeholder-icon')).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows matching Backoffice setup handoffs in app simulator panels', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'chainoffer' })

    render(<EditorRightPanel />)

    expect(screen.getByTestId('simulator-bo-handoff-chainoffer')).toHaveTextContent('Backoffice Setup')
    expect(screen.getByTestId('simulator-bo-handoff-chainoffer')).toHaveTextContent('Chain offer templates')
    expect(screen.getByTestId('simulator-bo-handoff-chainoffer')).toHaveTextContent('Chain offer themes')
  })

  it('saves the visible simulator state as reusable baseline and variant setups', async () => {
    useLayoutStore.setState({
      activeMode: 'fe',
      leftPanelTab: 'features',
      rightPanelTab: 'randomreward',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-experiment-save-baseline-randomreward'))
    fireEvent.click(screen.getByTestId('simulator-experiment-save-variant-randomreward'))

    await waitFor(() => {
      expect(useScenarioStore.getState().scenarios).toHaveLength(2)
    })
    const [baselineScenario, variantScenario] = useScenarioStore.getState().scenarios

    expect(baselineScenario?.name).toBe('Random Rewards baseline')
    expect(baselineScenario?.description).toBe('Random Rewards simulator baseline snapshot.')
    expect(variantScenario?.name).toBe('Random Rewards variant')
    expect(variantScenario?.description).toBe('Random Rewards simulator variant snapshot.')
    expect(variantScenario?.snapshot.harness).toMatchObject({
      brand: 'playfame',
      layout: {
        activeMode: 'fe',
        leftPanelTab: 'features',
        rightPanelTab: 'randomreward',
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'light',
      },
    })
    expect(screen.getByTestId('simulator-experiment-status-randomreward')).toHaveTextContent(
      'Saved variant: Random Rewards variant',
    )
  })

  it('copies a canonical prototype URL from the visible simulator panel', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=features&rp=chainoffer&r=/stale&vm=mobile')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'features',
      rightPanelTab: 'questline',
      selectedFixedWidth: 414,
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      viewportMode: 'fixedWidth',
    })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-experiment-copy-questline'))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1)
    })
    const copiedUrl = new URL(String(writeText.mock.calls[0]?.[0]))

    expect(copiedUrl.pathname).toBe('/')
    expect(copiedUrl.searchParams.get('m')).toBe('fe')
    expect(copiedUrl.searchParams.get('lp')).toBe('features')
    expect(copiedUrl.searchParams.get('rp')).toBe('questline')
    expect(copiedUrl.searchParams.get('r')).toBe('/game/sweet-bonanza')
    expect(copiedUrl.searchParams.get('w')).toBe('414')
    expect(copiedUrl.searchParams.get('vm')).toBe('mobile')
    expect(screen.getByTestId('simulator-experiment-status-questline')).toHaveTextContent('Prototype link copied')
  })

  it('shows Collectibles Backoffice setup handoffs in the Collectibles simulator panel', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'collectibles' })

    render(<EditorRightPanel />)

    expect(screen.getByTestId('simulator-bo-handoff-collectibles')).toHaveTextContent('Collectibles collections')
    expect(screen.getByTestId('simulator-bo-handoff-collectibles')).toHaveTextContent('Collectibles packs')
  })

  it('shows Reward Templates handoff in the Reward View preview panel', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'freereward-preview' })

    render(<EditorRightPanel />)

    expect(screen.getByTestId('simulator-bo-handoff-freereward-preview')).toHaveTextContent('Reward templates')
  })

  it('shows Tournament Backoffice setup handoff in the Tournament simulator panel', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'tournaments' })

    render(<EditorRightPanel />)

    expect(screen.getByTestId('simulator-bo-handoff-tournaments')).toHaveTextContent('Tournament templates')
    expect(screen.getByTestId('simulator-bo-handoff-tournaments')).toHaveTextContent('Tournament instances')
    expect(screen.getByTestId('simulator-bo-handoff-tournaments')).toHaveTextContent('schedule, eligibility')
    expect(screen.getByTestId('simulator-bo-handoff-tournaments')).toHaveTextContent('live tournament status')
  })

  it('syncs Monetization tab clicks into canonical share URLs', () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=features&rp=chainoffer&r=/stale&vm=mobile')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByRole('tab', { name: 'Lottery' }))

    const params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().rightPanelTab).toBe('lottery')
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('lottery')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('vm')).toBe('mobile')
  })

  it('syncs Visual tab clicks into canonical share URLs', () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=features&rp=chainoffer&r=/stale&vm=mobile')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })

    render(<EditorLeftPanel />)

    fireEvent.click(screen.getByRole('tab', { name: 'View' }))

    const params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().leftPanelTab).toBe('view')
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('view')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('vm')).toBe('mobile')
  })

  it('steers from app simulator handoff to the matching Backoffice view', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'chainoffer' })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-bo-handoff-chainoffer-chainofferthemes'))

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('ChainOffersThemesView')
    expect(window.location.search).toContain('m=bo')
    expect(window.location.search).toContain('bov=chainofferthemes')
  })

  it('steers from Collectibles simulator handoff to Collectibles packs Backoffice view', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'collectibles' })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-bo-handoff-collectibles-collectiblespacks'))

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('CollectiblesPacksView')
    expect(window.location.search).toContain('m=bo')
    expect(window.location.search).toContain('bov=collectiblespacks')
  })

  it('steers from Reward View handoff to Reward Templates Backoffice view', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'freereward-preview' })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-bo-handoff-freereward-preview-rewardtemplates'))

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('RewardTemplatesView')
    expect(window.location.search).toContain('m=bo')
    expect(window.location.search).toContain('bov=rewardtemplates')
  })

  it('steers from Tournament simulator handoff to Tournament Templates Backoffice view', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'tournaments' })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-bo-handoff-tournaments-tournamenttemplates'))

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentTemplatesView')
    expect(window.location.search).toContain('m=bo')
    expect(window.location.search).toContain('bov=tournamenttemplates')
  })

  it('steers from Tournament simulator handoff to Tournament Instances Backoffice view', () => {
    useLayoutStore.setState({ activeMode: 'fe', rightPanelTab: 'tournaments' })

    render(<EditorRightPanel />)

    fireEvent.click(screen.getByTestId('simulator-bo-handoff-tournaments-tournamentinstances'))

    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentInstancesView')
    expect(window.location.search).toContain('m=bo')
    expect(window.location.search).toContain('bov=tournamentinstances')
  })
})
