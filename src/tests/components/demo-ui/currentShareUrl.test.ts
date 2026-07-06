import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { createCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import { useLayoutStore } from '@/stores/layoutStore'

describe('current share URL', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/?m=fe&r=/stale-route')
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      selectedFixedWidth: 414,
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      viewportMode: 'fixedWidth',
    })
    useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('includes the active frontend route in canonical share URLs', () => {
    useLayoutStore.setState({ currentPathname: '/game/sweet-bonanza' })

    const url = new URL(createCurrentDemoShareUrl())

    expect(url.searchParams.get('m')).toBe('fe')
    expect(url.pathname).toBe('/')
    expect(url.searchParams.get('r')).toBe('/game/sweet-bonanza')
    expect(url.searchParams.get('rp')).toBe('chainoffer')
    expect(url.searchParams.get('w')).toBe('414')
  })

  it('clears stale route params from Backoffice canonical share URLs', () => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'gaming-features',
      currentPathname: '/game/sweet-bonanza',
    })
    useBoNavigationStore.getState().setActiveView('ChainOffersTemplatesView')

    const url = new URL(createCurrentDemoShareUrl())

    expect(url.searchParams.get('m')).toBe('bo')
    expect(url.pathname).toBe('/')
    expect(url.searchParams.get('boc')).toBe('gaming')
    expect(url.searchParams.get('bov')).toBe('chainofferstemplates')
    expect(url.searchParams.get('r')).toBeNull()
  })

  it('normalizes compact frontend share URLs to one side panel', () => {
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
    useLayoutStore.setState({
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
    })

    const url = new URL(createCurrentDemoShareUrl())

    expect(url.searchParams.get('lp')).toBe('0')
    expect(url.searchParams.get('rp')).toBe('chainoffer')
  })
})
