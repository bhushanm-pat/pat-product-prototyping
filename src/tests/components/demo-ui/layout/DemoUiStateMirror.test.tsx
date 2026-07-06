import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { DemoUiStateMirror } from '@/demo-ui/components/diagnostics/DemoUiStateMirror'
import { usePublishSimulatorDiagnostics } from '@/demo-ui/stores/useDemoUiDiagnosticsStore'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useBrandStore } from '@/app/brands'
import { useLayoutStore } from '@/stores/layoutStore'

interface DemoUiMirrorTestState {
  brandId: string
  layout: { currentPathname: string; leftPanelTab: string }
  scenarios: {
    activeScenarioDescription: string | null
    activeScenarioId: string | null
    activeScenarioName: string | null
  }
  simulators: { chainoffer: { activeCount: number; errorCount: number; errors: string[]; selectedId: string | null } }
  version: number
}

describe('DemoUiStateMirror', () => {
  beforeEach(() => {
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/lobby',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: false,
      viewportMode: 'fixedWidth',
    })
    useScenarioStore.setState({ activeScenarioId: 'scenario-1', scenarios: [createMirrorScenario('scenario-1')] })
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  it('exposes layout, brand, and scenario state as JSON data', () => {
    render(<DemoUiStateMirror />)

    const state = readMirrorState()
    expect(state.version).toBe(1)
    expect(state.brandId).toBe('playfame')
    expect(state.layout.currentPathname).toBe('/lobby')
    expect(state.layout.leftPanelTab).toBe('features')
    expect(state.scenarios.activeScenarioId).toBe('scenario-1')
    expect(state.scenarios.activeScenarioDescription).toBe('Review note.')
    expect(state.scenarios.activeScenarioName).toBe('Mirror Scenario')
    expect(screen.getByTestId('demo-ui-state-mirror')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('demo-ui-state-mirror')).not.toHaveAttribute('aria-live')
  })

  it('omits stale active scenario ids from shared diagnostics', () => {
    useScenarioStore.setState({ activeScenarioId: 'missing-scenario', scenarios: [createMirrorScenario('scenario-1')] })

    render(<DemoUiStateMirror />)

    const state = readMirrorState()
    expect(state.scenarios.activeScenarioId).toBeNull()
  })

  it('includes simulator diagnostics published from local component state', () => {
    render(
      <>
        <DiagnosticsPublisher />
        <DemoUiStateMirror />
      </>,
    )

    const state = readMirrorState()
    expect(state.simulators.chainoffer).toEqual({
      activeCount: 2,
      errorCount: 1,
      errors: ['Missing reward'],
      selectedId: 'offer-2',
    })
  })

  it('normalizes malformed simulator diagnostics before exposing shared state', () => {
    render(
      <>
        <MalformedDiagnosticsPublisher />
        <DemoUiStateMirror />
      </>,
    )

    const state = readMirrorState()
    expect(state.simulators.chainoffer).toEqual({
      activeCount: 0,
      errorCount: 1,
      errors: ['Missing reward'],
      selectedId: null,
    })
  })

  it('drops invalid simulator diagnostic shapes before exposing shared state', () => {
    render(
      <>
        <InvalidShapeDiagnosticsPublisher />
        <DemoUiStateMirror />
      </>,
    )

    const state = readMirrorState()
    expect(state.simulators.chainoffer).toEqual({
      activeCount: 0,
      errorCount: 1,
      errors: ['Missing reward'],
      selectedId: null,
    })
  })
})

function DiagnosticsPublisher() {
  usePublishSimulatorDiagnostics('chainoffer', {
    activeCount: 2,
    errors: ['Missing reward'],
    selectedId: 'offer-2',
  })
  return null
}

function MalformedDiagnosticsPublisher() {
  usePublishSimulatorDiagnostics('chainoffer', {
    activeCount: Number.NaN,
    errors: [' ', ' Missing reward ', ''],
    selectedId: '  ',
  })
  return null
}

function InvalidShapeDiagnosticsPublisher() {
  usePublishSimulatorDiagnostics('chainoffer', {
    activeCount: Number.POSITIVE_INFINITY,
    errors: [' Missing reward ', 404 as never, { message: 'Ignored' } as never],
    selectedId: 123 as never,
  })
  return null
}

function readMirrorState(): DemoUiMirrorTestState {
  const rawState = screen.getByTestId('demo-ui-state-mirror').getAttribute('data-demo-ui-state')
  if (rawState === null) throw new Error('Missing demo-ui state mirror JSON')
  return JSON.parse(rawState) as DemoUiMirrorTestState
}

function createMirrorScenario(id: string) {
  return {
    id,
    name: 'Mirror Scenario',
    description: 'Review note.',
    createdAt: 0,
    updatedAt: 0,
    snapshot: {} as never,
  }
}
