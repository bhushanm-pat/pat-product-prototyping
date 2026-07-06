import { getBrand, getDefaultBrand } from '@/app/brands'
import { getDeviceById } from '@/app/data/phoneDevices'
import {
  defaultGeneralInfoSubTab,
  defaultIntegrationsSubTab,
  getAccountMainTabLabel,
  getGeneralInfoSubTabLabel,
  getIntegrationsSubTabLabel,
} from '@/backoffice/config/accountNavigation'
import { getGamingFeatureViewLabels } from '@/backoffice/config/gamingNavigation'
import { getPaymentFeatureViewLabel } from '@/backoffice/config/paymentNavigation'
import type {
  AccountMainTab,
  GeneralInfoSubTab,
  IntegrationsSubTab,
} from '@/backoffice/stores/boAccountNavigationStore'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { getScenarioFeatureStateLabels } from '@/demo-ui/lib/scenarios/scenarioFeatureStateLabels'
import type { Scenario, StoreSnapshot } from '@/demo-ui/types/scenario'
import type { ActiveMode, BOCategory, LeftPanelTab, RightPanelTab } from '@/stores/layoutStore'
import { getRightPanelTabDefinition } from '@/utils/rightPanelTabs'

interface SuggestedScenarioNameInput {
  activeMode: ActiveMode
  boCategory?: BOCategory
  activeView: FeatureView | null
  accountTab?: AccountMainTab
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
  leftPanelTab?: LeftPanelTab
  paymentView?: PaymentFeatureView | null
  rightPanelTab: RightPanelTab
  showLeftPanel?: boolean
  showRightPanel?: boolean
}

interface ScenarioSetupDescriptionInput {
  isActive: boolean
  snapshot: StoreSnapshot
}

interface ScenarioDisplayDescriptionInput {
  isActive: boolean
  scenario: Pick<Scenario, 'description' | 'snapshot'>
}

interface ScenarioVariantSource {
  name: string
  description?: string
}

const LEFT_PANEL_TAB_LABELS: Record<NonNullable<StoreSnapshot['harness']>['layout']['leftPanelTab'], string> = {
  animations: 'Animations',
  features: 'Features',
  view: 'View',
}

/**
 * Creates a compact default name for a saved demo setup from current harness state.
 */
export function createSuggestedScenarioName({
  activeMode,
  activeView,
  accountTab,
  boCategory,
  generalInfoSubTab,
  integrationsSubTab,
  leftPanelTab,
  paymentView,
  rightPanelTab,
  showLeftPanel = true,
  showRightPanel = true,
}: SuggestedScenarioNameInput): string {
  if (activeMode === 'bo') {
    const backofficeLabel = getBackofficeViewLabel({
      accountTab,
      activeView,
      boCategory,
      generalInfoSubTab,
      integrationsSubTab,
      paymentView,
    })
    return `${backofficeLabel} BO demo`
  }

  if (!showLeftPanel && !showRightPanel) return 'Presentation app demo'
  if (!showRightPanel && leftPanelTab !== undefined) return `${LEFT_PANEL_TAB_LABELS[leftPanelTab]} panel demo`

  return `${getRightPanelTabDefinition(rightPanelTab).label} demo`
}

function getBackofficeViewLabel({
  accountTab,
  activeView,
  boCategory,
  generalInfoSubTab,
  integrationsSubTab,
  paymentView,
}: {
  accountTab?: AccountMainTab
  activeView: FeatureView | null
  boCategory?: BOCategory
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
  paymentView?: PaymentFeatureView | null
}): string {
  if (boCategory === 'account') return getAccountSurfaceLabel({ accountTab, generalInfoSubTab, integrationsSubTab })
  if (boCategory === 'payment') return getPaymentViewLabel(paymentView ?? undefined) ?? 'Payment'
  if (activeView === null) return 'Backoffice'

  const labels = getGamingFeatureViewLabels(activeView)
  return `${labels.groupLabel} ${labels.itemLabel}`
}

/**
 * Creates a compact saved-setup description for topbar menus.
 */
export function createScenarioSetupDescription({ isActive, snapshot }: ScenarioSetupDescriptionInput): string {
  const prefix = isActive ? ['Active'] : []
  const harness = snapshot.harness
  if (harness === undefined) return [...prefix, 'Legacy app state'].join(' · ')

  return [
    ...prefix,
    getScenarioBrandLabel(harness.brand),
    getScenarioSurfaceLabel(harness),
    ...getScenarioRouteLabels(harness),
    ...getScenarioFeatureStateLabels(snapshot, harness),
    getTitleCaseLabel(harness.layout.theme),
    getScenarioViewportLabel(harness),
  ].join(' · ')
}

/**
 * Creates the visible setup row/menu description, including optional prototype notes.
 */
export function createScenarioDisplayDescription({ isActive, scenario }: ScenarioDisplayDescriptionInput): string {
  const setupDescription = createScenarioSetupDescription({ isActive, snapshot: scenario.snapshot })
  const prototypeNote = scenario.description?.trim()

  return prototypeNote === undefined || prototypeNote.length === 0
    ? setupDescription
    : `${prototypeNote} · ${setupDescription}`
}

/**
 * Creates the default name for a whole-setup variant saved from an active baseline.
 */
export function createScenarioVariantName(source: ScenarioVariantSource): string {
  return `${source.name} variant`
}

/**
 * Creates a searchable note that preserves the baseline/variant relationship.
 */
export function createScenarioVariantDescription(source: ScenarioVariantSource): string {
  const sourceDescription = source.description?.trim()
  const prefix = `Variant forked from ${source.name}.`
  return sourceDescription === undefined || sourceDescription.length === 0 ? prefix : `${prefix} ${sourceDescription}`
}

function getScenarioBrandLabel(brandId: NonNullable<StoreSnapshot['harness']>['brand']): string {
  return (getBrand(brandId) ?? getDefaultBrand()).label
}

function getScenarioSurfaceLabel(harness: NonNullable<StoreSnapshot['harness']>): string {
  if (harness.layout.activeMode === 'bo') return getBackofficeSurfaceLabel(harness)

  if (harness.layout.showRightPanel) return `App · ${getRightPanelTabDefinition(harness.layout.rightPanelTab).label}`
  if (harness.layout.showLeftPanel) return `App · ${LEFT_PANEL_TAB_LABELS[harness.layout.leftPanelTab]}`
  return 'Presentation app'
}

function getBackofficeSurfaceLabel(harness: NonNullable<StoreSnapshot['harness']>): string {
  if (harness.layout.boCategory === 'account') {
    return `BO · Account · ${getAccountSurfaceLabel(harness.backoffice)}`
  }

  if (harness.layout.boCategory === 'payment') {
    const paymentLabel = getPaymentViewLabel(harness.backoffice.paymentView)
    return paymentLabel === null ? 'BO · Payment' : `BO · Payment · ${paymentLabel}`
  }

  const labels = getGamingFeatureViewLabels(harness.backoffice.activeView)
  return `BO · ${labels.groupLabel} · ${labels.itemLabel}`
}

function getScenarioRouteLabels(harness: NonNullable<StoreSnapshot['harness']>): string[] {
  const routePathname = harness.routePathname
  if (harness.layout.activeMode !== 'fe' || routePathname === undefined || routePathname === '/') return []

  const segments = routePathname.split('/').filter(Boolean)
  if (segments.length === 0) return []
  if (segments[0] === 'game' && segments[1] !== undefined) return ['Game', formatRouteSegmentLabel(segments[1])]

  return ['Route', ...segments.map(formatRouteSegmentLabel)]
}

function formatRouteSegmentLabel(segment: string): string {
  return segment
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ')
}

function getAccountSurfaceLabel({
  accountTab,
  generalInfoSubTab,
  integrationsSubTab,
}: {
  accountTab?: AccountMainTab
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
}): string {
  const accountLabel = accountTab === undefined ? 'Account' : getAccountMainTabLabel(accountTab)
  if (accountTab === 'GeneralInfo') {
    return `${accountLabel} · ${getGeneralInfoSubTabLabel(generalInfoSubTab ?? defaultGeneralInfoSubTab)}`
  }
  if (accountTab === 'Integrations') {
    return `${accountLabel} · ${getIntegrationsSubTabLabel(integrationsSubTab ?? defaultIntegrationsSubTab)}`
  }
  return accountLabel
}

function getPaymentViewLabel(paymentView: PaymentFeatureView | undefined): string | null {
  return paymentView === undefined ? null : getPaymentFeatureViewLabel(paymentView)
}

function getTitleCaseLabel(value: string): string {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`
}

function getScenarioViewportLabel(harness: NonNullable<StoreSnapshot['harness']>): string {
  if (harness.viewport === undefined) return 'Current viewport'
  if (harness.viewport.mode === 'desktopPreview') return 'Desktop'
  if (harness.viewport.mode === 'fixedWidth' && harness.viewport.selectedFixedWidth !== null) {
    return `${String(harness.viewport.selectedFixedWidth)}px`
  }

  return getDeviceById(harness.viewport.selectedDeviceId)?.name ?? 'Mobile'
}
