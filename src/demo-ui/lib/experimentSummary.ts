import type { DemoUiStateSnapshot } from '@/demo-ui/components/diagnostics/useDemoUiStateSnapshot'

const LEFT_PANEL_LABELS: Record<string, string> = {
  animations: 'Animations',
  features: 'Features',
  view: 'View',
}

const RIGHT_PANEL_LABELS: Record<string, string> = {
  chainoffer: 'Chain Offer',
  collectibles: 'Collectibles',
  'freereward-preview': 'Reward View',
  lottery: 'Lottery',
  loyalty: 'Loyalty',
  questline: 'Questline',
  randomreward: 'Random Rewards',
  tournaments: 'Tournaments',
}

const BO_CATEGORY_LABELS: Record<string, string> = {
  account: 'Account',
  gaming: 'Gaming',
  payment: 'Payment',
}

/** Creates a one-line copyable note for prototype review, QA, and repro handoff. */
export function createExperimentSummary(snapshot: DemoUiStateSnapshot): string {
  const parts = [
    formatId(snapshot.brandId),
    formatSurface(snapshot),
    formatRoute(snapshot.layout.currentPathname),
    formatViewport(snapshot),
    formatScenarioState(snapshot),
    formatSimulatorState(snapshot),
  ]

  return parts.filter((part) => part.length > 0).join(' · ')
}

function formatSurface(snapshot: DemoUiStateSnapshot): string {
  const layout = snapshot.layout
  if (layout.activeMode === 'bo') {
    return `BO ${BO_CATEGORY_LABELS[layout.boCategory] ?? formatId(layout.boCategory)}`
  }

  const visiblePanels = []
  if (layout.showLeftPanel) {
    visiblePanels.push(`left ${LEFT_PANEL_LABELS[layout.leftPanelTab] ?? formatId(layout.leftPanelTab)}`)
  }
  if (layout.showRightPanel) {
    visiblePanels.push(`right ${RIGHT_PANEL_LABELS[layout.rightPanelTab] ?? formatId(layout.rightPanelTab)}`)
  }

  return visiblePanels.length > 0 ? `App ${visiblePanels.join(' + ')}` : 'App presentation'
}

function formatRoute(pathname: string): string {
  return pathname === '/' ? 'home' : pathname
}

function formatViewport(snapshot: DemoUiStateSnapshot): string {
  const { selectedDeviceId, selectedFixedWidth, viewportMode } = snapshot.layout
  if (viewportMode === 'desktopPreview') return 'desktop preview'
  if (viewportMode === 'fixedWidth') {
    return selectedFixedWidth !== null ? `${String(selectedFixedWidth)}px` : 'fixed width'
  }
  return `device ${selectedDeviceId}`
}

function formatScenarioState(snapshot: DemoUiStateSnapshot): string {
  const setupCount = snapshot.scenarios.scenarioCount
  const countLabel = `${String(setupCount)} setup${setupCount === 1 ? '' : 's'}`
  const activeName = snapshot.scenarios.activeScenarioName
  const activeDescription = snapshot.scenarios.activeScenarioDescription

  if (activeName === null) return countLabel
  return activeDescription === null
    ? `${countLabel}, active ${activeName}`
    : `${countLabel}, active ${activeName}, ${activeDescription}`
}

function formatSimulatorState(snapshot: DemoUiStateSnapshot): string {
  const activeSummaries = Object.entries(snapshot.simulators)
    .map(([simulatorId, diagnostics]) => {
      const markers = []
      if (diagnostics.activeCount > 0) markers.push(`${String(diagnostics.activeCount)} active`)
      if (diagnostics.errorCount > 0) markers.push(`${String(diagnostics.errorCount)} errors`)
      if (diagnostics.selectedId !== null) markers.push(`selected ${diagnostics.selectedId}`)

      return markers.length > 0
        ? `${RIGHT_PANEL_LABELS[simulatorId] ?? formatId(simulatorId)}: ${markers.join(', ')}`
        : ''
    })
    .filter((summary) => summary.length > 0)

  return activeSummaries.length > 0 ? activeSummaries.join(' | ') : 'simulators idle'
}

function formatId(value: string): string {
  return value
    .split(/[-_]/u)
    .filter((part) => part.length > 0)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ')
}
