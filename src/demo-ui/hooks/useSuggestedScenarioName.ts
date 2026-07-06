import { useShallow } from 'zustand/react/shallow'

import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigation } from '@/backoffice/stores/boPaymentNavigationStore'
import { createSuggestedScenarioName } from '@/demo-ui/lib/scenarioNames'
import { useLayoutStore, type LayoutStore } from '@/stores/layoutStore'

/** Builds the current default scenario name from visible demo/BO navigation state. */
export function useSuggestedScenarioName(): string {
  const { activeMode, boCategory, leftPanelTab, rightPanelTab, showLeftPanel, showRightPanel } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      activeMode: state.activeMode,
      boCategory: state.boCategory,
      leftPanelTab: state.leftPanelTab,
      rightPanelTab: state.rightPanelTab,
      showLeftPanel: state.showLeftPanel,
      showRightPanel: state.showRightPanel,
    })),
  )
  const { activeView } = useBoNavigation()
  const { activeTab: accountTab, generalInfoSubTab, integrationsSubTab } = useBoAccountNavigation()
  const { activeView: paymentView } = useBoPaymentNavigation()

  return createSuggestedScenarioName({
    accountTab,
    activeMode,
    activeView,
    boCategory,
    generalInfoSubTab,
    integrationsSubTab,
    leftPanelTab,
    paymentView,
    rightPanelTab,
    showLeftPanel,
    showRightPanel,
  })
}
