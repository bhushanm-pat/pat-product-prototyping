import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { DemoScenarioMenu } from '@/demo-ui/components/layout/DemoScenarioMenu'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useLayoutStore } from '@/stores/layoutStore'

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

describe('DemoScenarioMenu', () => {
  beforeEach(() => {
    stubPopoverApi()
    window.history.replaceState(null, '', '/')
    localStorage.clear()
    useScenarioStore.getState().clearAll()
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      accent: 'magenta',
    })
    useBoAccountNavigationStore.getState().reset()
    useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('saves the current Backoffice setup from the topbar menu', async () => {
    useBrandStore.getState().setBrand('megabonanza')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      theme: 'dark',
    })
    useBoNavigationStore.getState().setActiveView('ChainOffersTemplatesView')

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    expect(await screen.findByText('Chain Offers Templates BO demo')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('setup-menu-save-current'))

    await waitFor(() => {
      expect(useScenarioStore.getState().scenarios).toHaveLength(1)
    })
    const scenario = useScenarioStore.getState().scenarios[0]

    expect(scenario?.name).toBe('Chain Offers Templates BO demo')
    expect(scenario?.snapshot.harness).toMatchObject({
      brand: 'megabonanza',
      layout: {
        activeMode: 'bo',
        boCategory: 'gaming-features',
        theme: 'dark',
      },
      backoffice: {
        activeView: 'ChainOffersTemplatesView',
      },
    })
  })

  it('saves an active setup variant from the current topbar state', async () => {
    useScenarioStore.getState().saveScenario('Checkout baseline', 'Source control for review.')
    useBrandStore.getState().setBrand('megabonanza')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'dark',
    })
    useBoNavigationStore.getState().setActiveView('TournamentTemplatesView')

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId('setup-menu-save-active-variant'))

    await waitFor(() => {
      expect(useScenarioStore.getState().scenarios).toHaveLength(2)
    })
    const variant = useScenarioStore.getState().scenarios[1]

    expect(variant?.name).toBe('Checkout baseline variant')
    expect(variant?.description).toBe('Variant forked from Checkout baseline. Source control for review.')
    expect(variant?.snapshot.harness).toMatchObject({
      brand: 'megabonanza',
      layout: {
        activeMode: 'bo',
        boCategory: 'gaming-features',
        theme: 'dark',
      },
      backoffice: {
        activeView: 'TournamentTemplatesView',
      },
    })
    expect(useScenarioStore.getState().activeScenarioId).toBe(variant?.id)
  })

  it('names presentation setups from the visible app surface', async () => {
    useLayoutStore.setState({
      activeMode: 'fe',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: false,
    })

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    expect(await screen.findByText('Presentation app demo')).toBeInTheDocument()
    fireEvent.click(await screen.findByTestId('setup-menu-save-current'))

    await waitFor(() => {
      expect(useScenarioStore.getState().scenarios).toHaveLength(1)
    })
    expect(useScenarioStore.getState().scenarios[0]?.name).toBe('Presentation app demo')
  })

  it('loads a saved setup from the topbar menu', async () => {
    useBrandStore.getState().setBrand('megabonanza')
    useLayoutStore.setState({
      activeMode: 'fe',
      leftPanelTab: 'features',
      rightPanelTab: 'questline',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'dark',
    })
    const scenarioId = useScenarioStore.getState().saveScenario('Questline review')

    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    })
    window.history.replaceState(null, '', '/?m=bo&boc=gaming&bov=lotteries')

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId(`setup-menu-scenario-${scenarioId}`))

    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'fe',
      leftPanelTab: 'features',
      rightPanelTab: 'questline',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'dark',
    })
    const params = new URLSearchParams(window.location.search)
    expect(params.get('m')).toBe('fe')
    expect(params.get('b')).toBe('megabonanza')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('questline')
    expect(params.get('t')).toBe('d')
    expect(params.get('vm')).toBe('mobile')
  })

  it('shows saved setup context in topbar menu entries', async () => {
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      rightPanelTab: 'randomreward',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })
    useLayoutStore.getState().setFixedWidth(414)
    const appScenarioId = useScenarioStore
      .getState()
      .saveScenario('Random Rewards app review', 'Reward popup variant snapshot.')

    useBrandStore.getState().setBrand('megabonanza')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      theme: 'dark',
    })
    useLayoutStore.getState().setSelectedDevice('iphone-se')
    useBoNavigationStore.getState().setActiveView('ChainOffersTemplatesView')
    const boScenarioId = useScenarioStore.getState().saveScenario('Chain Offers BO review')
    useScenarioStore.setState({ activeScenarioId: null })

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))

    expect(await screen.findByTestId(`setup-menu-scenario-${appScenarioId}`)).toHaveTextContent(
      'Reward popup variant snapshot. · PlayFame · App · Random Rewards · Light · 414px',
    )
    expect(await screen.findByTestId(`setup-menu-scenario-${boScenarioId}`)).toHaveTextContent(
      'MegaBonanza · BO · Chain Offers · Templates · Dark · iPhone SE',
    )
  })

  it('pins the active setup and searches across all saved setups in the topbar menu', async () => {
    const scenarioIds: string[] = []
    for (let index = 1; index <= 10; index += 1) {
      scenarioIds.push(useScenarioStore.getState().saveScenario(`Setup ${String(index)}`))
    }
    const oldestScenarioId = scenarioIds[0]
    const secondOldestScenarioId = scenarioIds[1]
    const newestScenarioId = scenarioIds[9]
    if (oldestScenarioId === undefined || secondOldestScenarioId === undefined || newestScenarioId === undefined) {
      throw new Error('Expected seeded scenarios')
    }
    useScenarioStore.setState({ activeScenarioId: oldestScenarioId })

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))

    const oldestScenarioItem = await screen.findByTestId(`setup-menu-scenario-${oldestScenarioId}`)
    expect(oldestScenarioItem).toHaveTextContent('Setup 1')
    expect(oldestScenarioItem).toHaveTextContent('Active')
    expect(await screen.findByTestId(`setup-menu-scenario-${newestScenarioId}`)).toHaveTextContent('Setup 10')
    expect(await screen.findByTestId(`setup-menu-scenario-${secondOldestScenarioId}`)).toHaveTextContent('Setup 2')
    expect(screen.queryByTestId('setup-menu-overflow-summary')).not.toBeInTheDocument()
    const scenarioItems = screen.getAllByTestId(/^setup-menu-scenario-/)
    const expectedScenarioIds = [oldestScenarioId, ...scenarioIds.slice(1).reverse()]
    expect(scenarioItems).toHaveLength(10)
    expect(scenarioItems.map((item) => item.getAttribute('data-testid'))).toEqual(
      expectedScenarioIds.map((id) => `setup-menu-scenario-${id}`),
    )

    fireEvent.change(await screen.findByRole('searchbox', { name: 'Search saved setups' }), {
      target: { value: 'Setup 2' },
    })

    expect(screen.getByTestId(`setup-menu-scenario-${secondOldestScenarioId}`)).toHaveTextContent('Setup 2')
    expect(screen.queryByTestId(`setup-menu-scenario-${newestScenarioId}`)).not.toBeInTheDocument()
    expect(screen.getAllByTestId(/^setup-menu-scenario-/)).toHaveLength(1)
  })

  it('opens the full setup library from Backoffice mode', async () => {
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=payment&bop=RiskRedemptionView&w=414&vm=mobile&t=l&lp=features&rp=chainoffer&r=/game/sweet-bonanza',
    )
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'payment',
      currentPathname: '/game/sweet-bonanza',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    })

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId('setup-menu-open-library'))

    const params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState()).toMatchObject({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'features',
      showLeftPanel: true,
      showRightPanel: false,
    })
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('0')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
    expect(params.get('boc')).toBeNull()
    expect(params.get('bop')).toBeNull()
    expect(params.get('r')).toBeNull()
  })

  it('copies the current setup URL from the topbar menu', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    window.history.replaceState(null, '', '/?b=playfame&m=bo&bov=chainofferstemplates&t=l')
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'account',
      selectedFixedWidth: null,
      showLeftPanel: false,
      showRightPanel: false,
      viewportMode: 'device',
    })
    useBoAccountNavigationStore.getState().setActiveTab('GeneralInfo')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Address')

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId('setup-menu-copy-link'))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        'http://localhost:3000/?b=playfame&m=bo&t=l&lp=0&rp=0&boc=account&boat=generalinfo&boag=Address&vm=mobile',
      )
    })
    expect(screen.getByTestId('menu-setups')).toHaveTextContent('COPIED')
    expect(screen.getByTestId('setup-copy-status')).toHaveTextContent('Current setup link copied')
  })

  it('copies the current experiment summary from the topbar menu', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/lobby',
      leftPanelTab: 'features',
      rightPanelTab: 'randomreward',
      selectedFixedWidth: 414,
      showLeftPanel: true,
      showRightPanel: true,
      viewportMode: 'fixedWidth',
    })

    render(<DemoScenarioMenu />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId('setup-menu-copy-summary'))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        'Playfame · App left Features + right Random Rewards · /lobby · 414px · 0 setups · simulators idle',
      )
    })
    expect(screen.getByTestId('setup-copy-status')).toHaveTextContent('Experiment summary copied')
  })

  it('keeps compact copy feedback short when clipboard is unavailable', async () => {
    vi.stubGlobal('navigator', {})

    render(<DemoScenarioMenu compact />)

    fireEvent.click(screen.getByTestId('menu-setups'))
    fireEvent.click(await screen.findByTestId('setup-menu-copy-link'))

    await waitFor(() => {
      expect(screen.getByTestId('menu-setups')).toHaveTextContent('ERR')
    })
    expect(screen.getByTestId('setup-copy-status')).toHaveTextContent('Clipboard unavailable')
  })
})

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
