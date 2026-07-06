import { act, render, screen } from '@testing-library/react'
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
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    playSwish: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

describe('ScenariosSection ordering', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        addEventListener: vi.fn(),
        addListener: vi.fn(),
        dispatchEvent: vi.fn(),
        matches: false,
        media: query,
        onchange: null,
        removeEventListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    )
    localStorage.clear()
    useScenarioStore.getState().clearAll()
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
      viewportMode: 'device',
    })
    useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('renders active scenario first and remaining scenarios newest first', () => {
    let firstScenarioId = ''
    act(() => {
      firstScenarioId = useScenarioStore.getState().saveScenario('First Scenario')
      useScenarioStore.getState().saveScenario('Second Scenario')
      useScenarioStore.getState().saveScenario('Third Scenario')
      useScenarioStore.setState({ activeScenarioId: firstScenarioId })
    })

    render(<ScenariosSection />)

    const rows = screen.getAllByRole('listitem')
    expect(rows).toHaveLength(3)
    expect(nth(rows, 0)).toHaveTextContent('First Scenario')
    expect(nth(rows, 0)).toHaveTextContent('Active')
    expect(nth(rows, 1)).toHaveTextContent('Third Scenario')
    expect(nth(rows, 2)).toHaveTextContent('Second Scenario')
  })
})
