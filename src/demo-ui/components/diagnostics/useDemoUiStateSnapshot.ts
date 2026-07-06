import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { useBrandSelection } from '@/app/brands'
import { useDemoUiDiagnosticsStore } from '@/demo-ui/stores/useDemoUiDiagnosticsStore'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useLayoutStore, type LayoutStore } from '@/stores/layoutStore'

export interface DemoUiStateSnapshot {
  brandId: string
  layout: Pick<
    LayoutStore,
    | 'accent'
    | 'activeMode'
    | 'boCategory'
    | 'currentPathname'
    | 'leftPanelTab'
    | 'rightPanelTab'
    | 'selectedDeviceId'
    | 'selectedFixedWidth'
    | 'showLeftPanel'
    | 'showRightPanel'
    | 'theme'
    | 'viewportMode'
  >
  scenarios: {
    activeScenarioId: string | null
    activeScenarioDescription: string | null
    activeScenarioName: string | null
    scenarioCount: number
  }
  simulators: ReturnType<typeof useDemoUiDiagnosticsStore.getState>['simulators']
  version: 1
}

/** Reads the current demo-ui runtime state for hidden mirrors and visible diagnostics. */
export function useDemoUiStateSnapshot(): DemoUiStateSnapshot {
  const layout = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      accent: state.accent,
      activeMode: state.activeMode,
      boCategory: state.boCategory,
      currentPathname: state.currentPathname,
      leftPanelTab: state.leftPanelTab,
      rightPanelTab: state.rightPanelTab,
      selectedDeviceId: state.selectedDeviceId,
      selectedFixedWidth: state.selectedFixedWidth,
      showLeftPanel: state.showLeftPanel,
      showRightPanel: state.showRightPanel,
      theme: state.theme,
      viewportMode: state.viewportMode,
    })),
  )
  const { activeBrandId } = useBrandSelection()
  const scenarioState = useScenarioStore(
    useShallow((state) => {
      const activeScenario =
        state.activeScenarioId === null
          ? undefined
          : state.scenarios.find((scenario) => scenario.id === state.activeScenarioId)

      return {
        activeScenarioId: activeScenario?.id ?? null,
        activeScenarioDescription: activeScenario?.description?.trim() || null,
        activeScenarioName: activeScenario?.name ?? null,
        scenarioCount: state.scenarios.length,
      }
    }),
  )
  const simulators = useDemoUiDiagnosticsStore((state) => state.simulators)

  return useMemo(
    () => ({
      brandId: activeBrandId,
      layout,
      scenarios: scenarioState,
      simulators,
      version: 1,
    }),
    [activeBrandId, layout, scenarioState, simulators],
  )
}
