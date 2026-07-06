import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { ScenariosSection } from '@/demo-ui/components/sections/ScenariosSection'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useLayoutStore } from '@/stores/layoutStore'
import { nth } from '@/tests/setup'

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

describe('ScenariosSection variant saving', () => {
  beforeEach(() => {
    stubScenarioMediaQuery(false)
    window.history.replaceState(null, '', '/')
    localStorage.clear()
    useScenarioStore.getState().clearAll()
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
      viewportMode: 'device',
    })
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('hides whole-setup variant save until a setup is active', () => {
    render(<ScenariosSection />)
    expect(screen.queryByTestId('scenario-save-active-variant-button')).not.toBeInTheDocument()
  })

  it('saves a whole-setup variant from the active setup and current state', async () => {
    act(() => {
      useScenarioStore.getState().saveScenario('User Scenario', 'Baseline for checkout reward copy test.')
    })
    useLayoutStore.setState({
      rightPanelTab: 'randomreward',
      showRightPanel: true,
      theme: 'dark',
    })

    render(<ScenariosSection />)
    fireEvent.click(screen.getByTestId('scenario-save-active-variant-button'))

    await waitFor(() => {
      expect(useScenarioStore.getState().scenarios).toHaveLength(2)
    })

    const variant = nth(useScenarioStore.getState().scenarios, 1)
    expect(variant.name).toBe('User Scenario variant')
    expect(variant.description).toBe('Variant forked from User Scenario. Baseline for checkout reward copy test.')
    expect(variant.snapshot.harness?.layout).toMatchObject({
      rightPanelTab: 'randomreward',
      showRightPanel: true,
      theme: 'dark',
    })
    expect(useScenarioStore.getState().activeScenarioId).toBe(variant.id)
    expect(screen.getByTestId(`scenario-primary-load-${variant.id}`)).toHaveTextContent(
      'Variant forked from User Scenario. Baseline for checkout reward copy test.',
    )
  })
})

function stubScenarioMediaQuery(isCompact: boolean) {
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
