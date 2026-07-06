import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { EditorTopBar } from '@/demo-ui/components/layout/EditorTopBar'
import { useLayoutStore } from '@/stores/layoutStore'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { reinitializePresets } from '@/app/hooks/auto-init/useAutoInitOffers'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    playSwish: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

vi.mock('@/app/hooks/auto-init/useAutoInitOffers', () => ({
  reinitializePresets: vi.fn(),
}))

describe('EditorTopBar', () => {
  beforeEach(() => {
    stubPopoverApi()
    stubTopbarMediaQuery(false)
    window.history.replaceState(null, '', '/')
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
    useBoPaymentNavigationStore.getState().setActiveView('OfferTemplateView')
    useBoAccountNavigationStore.getState().reset()
    useLayoutStore.setState({
      showLeftPanel: true,
      showRightPanel: false,
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      theme: 'light',
      accent: 'magenta',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('hides editor toggles in BO and restores FE panel state when returning', () => {
    render(<EditorTopBar />)

    expect(screen.getByRole('button', { name: 'Reset demo presets' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open view settings' })).toBeInTheDocument()
    expect(screen.getByTestId('menu-tour')).toHaveTextContent('TOUR')
    expect(screen.getByTestId('menu-tour')).toHaveAccessibleName('Open guided tour shortcuts')
    expect(screen.getByRole('radio', { name: 'App' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Backoffice' })).toHaveAttribute('aria-checked', 'false')

    let leftToggle = screen.getByTestId('toggle-left-panel')
    let rightToggle = screen.getByTestId('toggle-right-panel')

    expect(leftToggle).toHaveAccessibleName('Hide controls panel')
    expect(rightToggle).toHaveAccessibleName('Show data panel')
    expect(leftToggle).toHaveAttribute('aria-pressed', 'true')
    expect(rightToggle).toHaveAttribute('aria-pressed', 'false')
    expect(leftToggle).not.toBeDisabled()
    expect(rightToggle).not.toBeDisabled()
    expect(screen.getByTestId('topbar-right-actions')).toHaveClass('ms-auto')
    expect(screen.getByTestId('topbar-right-actions')).toContainElement(screen.getByTestId('reset-presets'))
    expect(screen.getByTestId('topbar-right-actions')).not.toHaveClass('ml-auto')

    fireEvent.click(screen.getByTestId('mode-toggle-bo'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    let params = new URLSearchParams(window.location.search)
    expect(params.get('m')).toBe('bo')
    expect(params.get('lp')).toBe('0')
    expect(params.get('rp')).toBe('0')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Overview')
    expect(screen.queryByTestId('toggle-left-panel')).not.toBeInTheDocument()
    expect(screen.queryByTestId('toggle-right-panel')).not.toBeInTheDocument()
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)

    fireEvent.click(screen.getByTestId('mode-toggle-fe'))
    leftToggle = screen.getByTestId('toggle-left-panel')
    rightToggle = screen.getByTestId('toggle-right-panel')

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    params = new URLSearchParams(window.location.search)
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('0')
    expect(params.get('boc')).toBeNull()
    expect(params.get('boat')).toBeNull()
    expect(screen.getByTestId('toggle-left-panel')).toHaveAccessibleName('Hide controls panel')
    expect(screen.getByTestId('toggle-right-panel')).toHaveAccessibleName('Show data panel')
    expect(leftToggle).not.toBeDisabled()
    expect(rightToggle).not.toBeDisabled()
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)
  })

  it('keeps side panels mutually exclusive in compact topbar mode', () => {
    stubTopbarMediaQuery(true)

    render(<EditorTopBar />)

    expect(screen.getByTestId('reset-presets')).toHaveAccessibleName('Reset demo presets')
    expect(screen.getByTestId('reset-presets')).not.toHaveTextContent('Reset')
    expect(screen.getByTestId('menu-tour')).toHaveTextContent('TOUR')
    expect(screen.getByTestId('menu-tour')).toHaveAccessibleName('Open guided tour shortcuts')

    fireEvent.click(screen.getByTestId('toggle-right-panel'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(false)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?m=fe&lp=0&rp=chainoffer&t=l')
    expect(screen.getByTestId('toggle-left-panel')).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByTestId('toggle-right-panel')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('menu-tour')).toHaveTextContent('T1')
    expect(screen.getByTestId('menu-tour')).toHaveAccessibleName(
      'Open guided tour shortcuts, current step 1 of 18: Chain offer lab',
    )

    fireEvent.click(screen.getByTestId('toggle-left-panel'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)
    expect(window.location.search).toBe('?m=fe&lp=features&rp=0&t=l')
    expect(screen.getByTestId('toggle-left-panel')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('toggle-right-panel')).toHaveAttribute('aria-pressed', 'false')
  })

  it('labels the TOUR trigger for ordered and direct shortcuts', () => {
    useLayoutStore.setState({
      activeMode: 'fe',
      rightPanelTab: 'collectibles',
      showRightPanel: true,
    })

    const { unmount } = render(<EditorTopBar />)

    expect(screen.getByTestId('menu-tour')).toHaveTextContent('TOUR 15/18')
    expect(screen.getByTestId('menu-tour')).toHaveAccessibleName(
      'Open guided tour shortcuts, current step 15 of 18: Collectibles lab',
    )

    unmount()
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
    })
    useBoNavigationStore.getState().setActiveView('TournamentInstancesView')

    render(<EditorTopBar />)

    expect(screen.getByTestId('menu-tour')).toHaveTextContent('TOUR · BO tournament runs')
    expect(screen.getByTestId('menu-tour')).toHaveAccessibleName(
      'Open guided tour shortcuts, current shortcut: BO tournament runs',
    )
  })

  it('canonicalizes topbar URL writes from non-root app routes', () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?r=/stale-route&vm=mobile')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/game/sweet-bonanza',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: false,
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('toggle-right-panel'))

    let params = new URLSearchParams(window.location.search)
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('vm')).toBe('mobile')

    fireEvent.click(screen.getByTestId('mode-toggle-bo'))

    params = new URLSearchParams(window.location.search)
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('bo')
    expect(params.get('lp')).toBe('0')
    expect(params.get('rp')).toBe('0')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('r')).toBeNull()
    expect(params.get('vm')).toBe('mobile')
  })

  it('runs the demo preset reset action from the topbar', () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByRole('button', { name: 'Reset demo presets' }))

    expect(reinitializePresets).toHaveBeenCalledTimes(1)
  })

  it('toggles presentation and workbench views from the view menu', async () => {
    useLayoutStore.setState({
      activeMode: 'fe',
      showLeftPanel: true,
      showRightPanel: true,
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByText('Hide controls and data panels.')).toBeInTheDocument()
    fireEvent.click(await screen.findByText('Presentation view'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(false)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)
    expect(window.location.search).toBe('?m=fe&lp=0&rp=0&t=l')

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByText('Show controls and data panels.')).toBeInTheDocument()
    fireEvent.click(await screen.findByText('Workbench view'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?m=fe&lp=features&rp=chainoffer&t=l')
  })

  it('syncs theme menu changes into the share URL', async () => {
    window.history.replaceState(null, '', '/?m=fe&lp=features&rp=chainoffer&t=l')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-view'))
    fireEvent.click(await screen.findByText('Theme'))
    fireEvent.click(await screen.findByText('Dark'))

    expect(useLayoutStore.getState().theme).toBe('dark')
    expect(window.location.search).toBe('?m=fe&lp=features&rp=chainoffer&t=d')
  })

  it('switches Backoffice areas from the view menu with clean share params', async () => {
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=gaming&bov=chainofferthemes&boe=chainoffer&bomt=list&boat=creator&boag=Address&boai=TrustPilot&t=d',
    )
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      theme: 'dark',
    })
    useBoAccountNavigationStore.getState().setActiveTab('GeneralInfo')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Address')
    useBoAccountNavigationStore.getState().setIntegrationsSubTab('TrustPilot')
    useBoNavigationStore.getState().setActiveView('ChainOffersThemesView')
    useBoPaymentNavigationStore.getState().setActiveView('RiskRedemptionView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByText('Backoffice area')).toBeInTheDocument()
    expect(await screen.findByTestId('view-bo-area-gaming-features')).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(await screen.findByTestId('view-bo-area-payment'))

    let params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('payment')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('payment')
    expect(params.get('bop')).toBe('RiskRedemptionView')
    expect(params.get('t')).toBe('d')
    expect(params.get('bov')).toBeNull()
    expect(params.get('boe')).toBeNull()
    expect(params.get('bomt')).toBeNull()
    expect(params.get('boat')).toBeNull()
    expect(params.get('boag')).toBeNull()
    expect(params.get('boai')).toBeNull()

    fireEvent.click(screen.getByTestId('menu-view'))
    fireEvent.click(await screen.findByTestId('view-bo-area-gaming-features'))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(params.get('boc')).toBe('gaming')
    expect(params.get('bov')).toBe('chainofferthemes')
    expect(params.get('bop')).toBeNull()
    expect(params.get('boag')).toBeNull()

    fireEvent.click(screen.getByTestId('menu-view'))
    fireEvent.click(await screen.findByTestId('view-bo-area-account'))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('account')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')
    expect(params.get('boai')).toBeNull()
    expect(params.get('bov')).toBeNull()
    expect(params.get('bop')).toBeNull()
  })

  it('steers from the tour menu to matching Backoffice feature views', async () => {
    window.history.replaceState(null, '', '/?w=414&vm=mobile')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Scan templates, tags, flags, and map types.')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-bo-chainofferstemplates'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('ChainOffersTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=chainofferstemplates&m=bo&t=l&w=414&vm=mobile')
  })

  it('steers to expanded Backoffice tour coverage', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByTestId('tour-bo-gamificationachievements')).toHaveTextContent('Gamification achievements')
    expect(await screen.findByTestId('tour-bo-tournamenttemplates')).toHaveTextContent('Tournament templates')
    expect(await screen.findByTestId('tour-bo-tournamentinstances')).toHaveTextContent('Tournament instances')
    expect(await screen.findByTestId('tour-bo-rewardtemplates')).toHaveTextContent('Reward templates')
    expect(await screen.findByTestId('tour-bo-account-address')).toHaveTextContent('Account address')
    expect(await screen.findByTestId('tour-bo-payment-risk-redemption')).toHaveTextContent('Payment risk queue')
    fireEvent.click(await screen.findByTestId('tour-bo-gamificationachievements'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('GamificationAchievementsView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=gamificationachievements&m=bo&t=l')
  })

  it('steers to Account and Payment Backoffice tour coverage', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.click(await screen.findByTestId('tour-bo-account-address'))

    let params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('account')
    expect(useBoAccountNavigationStore.getState()).toMatchObject({
      activeTab: 'GeneralInfo',
      generalInfoSubTab: 'Address',
    })
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.click(await screen.findByTestId('tour-bo-payment-risk-redemption'))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('payment')
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
    expect(params.get('boc')).toBe('payment')
    expect(params.get('bop')).toBe('RiskRedemptionView')
    expect(params.get('boat')).toBeNull()
    expect(params.get('boag')).toBeNull()
  })

  it('steers to the Collectibles app simulator from the tour menu', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByTestId('tour-app-collectibles')).toHaveTextContent('Collectibles simulator')
    fireEvent.click(await screen.findByTestId('tour-app-collectibles'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().leftPanelTab).toBe('features')
    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=collectibles&t=l')
  })

  it('steers to Reward View and Tournament app simulators from the tour menu', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByTestId('tour-app-freereward-preview')).toHaveTextContent('Reward view preview')
    expect(await screen.findByTestId('tour-app-tournaments')).toHaveTextContent('Tournament simulator')
    fireEvent.click(await screen.findByTestId('tour-app-freereward-preview'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('freereward-preview')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=freereward-preview&t=l')
  })

  it('filters the tour menu before launching a direct shortcut', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Search tour shortcuts' }), {
      target: { value: 'tournament' },
    })

    expect(await screen.findByTestId('tour-app-tournaments')).toHaveTextContent('Tournament simulator')
    expect(await screen.findByTestId('tour-bo-tournamentinstances')).toHaveTextContent('Tournament instances')
    expect(screen.queryByTestId('tour-app-chainoffer')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('tour-bo-tournamentinstances'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentInstancesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=tournamentinstances&m=bo&t=l')
  })

  it('searches ordered employee-tour steps as direct launch rows', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Search tour shortcuts' }), {
      target: { value: '15' },
    })

    expect(screen.queryByText('Tour path')).not.toBeInTheDocument()

    const step = await screen.findByTestId('tour-path-app-collectibles')
    expect(step).toHaveTextContent('15. Collectibles lab')

    fireEvent.click(step)

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=collectibles&t=l')
  })

  it('shows and searches TOUR proof labels', async () => {
    stubTopbarMediaQuery(false, true)

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))

    expect(await screen.findByTestId('tour-bo-payment-risk-redemption')).toHaveTextContent('BO queue')

    fireEvent.change(await screen.findByRole('searchbox', { name: 'Search tour shortcuts' }), {
      target: { value: 'BO queue' },
    })

    expect(screen.getByTestId('tour-bo-payment-risk-redemption')).toHaveTextContent('Payment risk queue')
    expect(screen.queryByTestId('tour-app-chainoffer')).not.toBeInTheDocument()
  })

  it('advances through the ordered employee tour from the tour menu', async () => {
    useLayoutStore.setState({
      activeMode: 'fe',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Step 2 of 18 · BO chain offers')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-next-stop'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('ChainOffersTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=chainofferstemplates&m=bo&t=l')
  })

  it('advances the ordered employee tour through Tournament app and Backoffice stops', async () => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      showLeftPanel: false,
      showRightPanel: false,
      rightPanelTab: 'questline',
    })
    useBoNavigationStore.getState().setActiveView('QLTemplatesView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Step 9 of 18 · Tournament lab')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-next-stop'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('tournaments')
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=tournaments&t=l')

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Step 10 of 18 · BO tournaments')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-next-stop'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentTemplatesView')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=tournamenttemplates&m=bo&t=l')
  })

  it('opens Backoffice tour stops on the canonical root path from app routes', async () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?r=/stale-route&vm=mobile')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/game/sweet-bonanza',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.click(await screen.findByTestId('tour-next-stop'))

    expect(useLayoutStore.getState().activeMode).toBe('bo')
    expect(window.location.pathname).toBe('/')
    expect(window.location.search).toBe('?b=playfame&boc=gaming&bov=chainofferstemplates&m=bo&t=l&vm=mobile')
  })

  it('steers from the tour menu back to app simulator controls', async () => {
    window.history.replaceState(null, '', '/?vm=desktop')
    useLayoutStore.setState({
      activeMode: 'bo',
      showLeftPanel: false,
      showRightPanel: false,
      rightPanelTab: 'chainoffer',
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Review quest progress, claim windows, and rewards.')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-app-questline'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().leftPanelTab).toBe('features')
    expect(useLayoutStore.getState().rightPanelTab).toBe('questline')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=questline&t=l&vm=desktop')
  })

  it('opens app tour stops on the canonical root path while preserving app route params', async () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?vm=desktop')
    useLayoutStore.setState({
      activeMode: 'bo',
      currentPathname: '/game/sweet-bonanza',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: false,
    })

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    fireEvent.click(await screen.findByTestId('tour-app-questline'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('questline')
    expect(window.location.pathname).toBe('/')
    expect(window.location.search).toBe(
      '?b=playfame&lp=features&m=fe&r=%2Fgame%2Fsweet-bonanza&rp=questline&t=l&vm=desktop',
    )
  })

  it('shows a contextual return from BO view to matching app prototype', async () => {
    setGamingBoTopbarState('randomreward')
    useLayoutStore.setState({ theme: 'dark' })
    useBoNavigationStore.getState().setActiveView('ChainOffersThemesView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(await screen.findByText('Current BO view')).toBeInTheDocument()
    expect(
      await screen.findByText('Chain offer lab · Build free/purchase steps, expiry, and progress.'),
    ).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-current-bo-open-app'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().leftPanelTab).toBe('features')
    expect(useLayoutStore.getState().rightPanelTab).toBe('chainoffer')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=chainoffer&t=d')
  })

  it('shows a visible BO-to-app return button for matching Gaming Backoffice views', () => {
    window.history.replaceState(null, '', '/?w=414&vm=mobile')
    setGamingBoTopbarState()
    useBoNavigationStore.getState().setActiveView('TournamentTemplatesView')

    render(<EditorTopBar />)

    const returnButton = screen.getByTestId('bo-open-matching-app')
    expect(returnButton).toHaveAccessibleName('Open matching app prototype: Tournament lab')
    expect(returnButton).toHaveTextContent('Open Tournament lab')

    fireEvent.click(returnButton)

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('tournaments')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=tournaments&t=l&w=414&vm=mobile')
  })

  it('shows a contextual return from Collectibles BO to Collectibles app prototype', async () => {
    setGamingBoTopbarState()
    useBoNavigationStore.getState().setActiveView('CollectiblesPacksView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(
      await screen.findByText('Collectibles lab · Prototype albums, pack openings, exchanges, and event triggers.'),
    ).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-current-bo-open-app'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=collectibles&t=l')
  })

  it('shows a contextual return from Reward Templates BO to Reward View prototype', async () => {
    setGamingBoTopbarState()
    useBoNavigationStore.getState().setActiveView('RewardTemplatesView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(
      await screen.findByText(
        'Reward view · Preview combined reward bundles across coins, spins, XP, packs, and avatars.',
      ),
    ).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-current-bo-open-app'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('freereward-preview')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=freereward-preview&t=l')
  })

  it('shows a contextual return from Tournament BO to Tournament app prototype', async () => {
    setGamingBoTopbarState()
    useBoNavigationStore.getState().setActiveView('TournamentTemplatesView')

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-tour'))
    expect(
      await screen.findByText('Tournament lab · Join, activate, score, and finish mock tournaments.'),
    ).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('tour-current-bo-open-app'))

    expect(useLayoutStore.getState().activeMode).toBe('fe')
    expect(useLayoutStore.getState().rightPanelTab).toBe('tournaments')
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?b=playfame&lp=features&m=fe&rp=tournaments&t=l')
  })
})

function stubTopbarMediaQuery(isCompact: boolean, isMenuDesktop = false) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(max-width: 920px)' ? isCompact : query === '(min-width: 768px)' ? isMenuDesktop : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

function setGamingBoTopbarState(rightPanelTab: 'chainoffer' | 'randomreward' = 'chainoffer') {
  useLayoutStore.setState({
    activeMode: 'bo',
    boCategory: 'gaming-features',
    showLeftPanel: false,
    showRightPanel: false,
    rightPanelTab,
  })
}

function stubPopoverApi() {
  const nativeMatches = Object.getOwnPropertyDescriptor(Element.prototype, 'matches')?.value as
    ((this: Element, selectors: string) => boolean) | undefined

  Object.defineProperty(HTMLElement.prototype, 'matches', {
    configurable: true,
    value(this: HTMLElement, selector: string) {
      if (selector === ':popover-open') return this.hasAttribute('data-popover-open')
      return nativeMatches?.call(this, selector) ?? false
    },
  })
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    value(this: HTMLElement) {
      this.setAttribute('data-popover-open', 'true')
    },
  })
  Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
    configurable: true,
    value(this: HTMLElement) {
      this.removeAttribute('data-popover-open')
    },
  })
}
