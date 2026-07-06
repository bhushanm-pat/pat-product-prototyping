import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'
import {
  defaultAccountMainTab,
  defaultGeneralInfoSubTab,
  defaultIntegrationsSubTab,
  isAccountMainTab,
  isGeneralInfoSubTab,
  isIntegrationsSubTab,
  type AccountMainTab,
  type GeneralInfoSubTab,
  type IntegrationsSubTab,
} from '@/backoffice/config/accountNavigation'
import { BO_CATEGORY_IDS, DEFAULT_BO_CATEGORY } from '@/backoffice/config/boCategories'
import { defaultGamingFeatureView, isGamingFeatureView } from '@/backoffice/config/gamingNavigation'
import {
  defaultPaymentFeatureView,
  isPaymentFeatureView,
  type PaymentFeatureView,
} from '@/backoffice/config/paymentNavigation'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { buildBackofficeShareParams } from '@/demo-ui/lib/backofficeShareParams'
import { replaceDemoShareUrl } from '@/demo-ui/lib/demoShareUrl'
import { buildFrontendShareParams } from '@/demo-ui/lib/frontendShareParams'
import type { StoreSnapshot } from '@/demo-ui/types/scenario'
import { useLayoutStore } from '@/stores/layoutStore'
import { resolveCompactFrontendPanelVisibility } from '@/demo-ui/lib/compactPanelState'
import { isBrandId, isLeftPanelTab, isRightPanelTab } from '@/utils/urlParams'
import { isNonBlankString, isPositiveSafeInteger, isRecord } from './scenarioSnapshotGuards'

const ACTIVE_MODE_VALUES = ['fe', 'bo'] as const
const THEME_VALUES = ['dark', 'light'] as const
const ACCENT_VALUES = ['cyan', 'green', 'magenta', 'orange', 'blue', 'violet', 'red'] as const
const VIEWPORT_MODE_VALUES = ['device', 'fixedWidth', 'desktopPreview'] as const
const DEFAULT_HARNESS_SNAPSHOT: NonNullable<StoreSnapshot['harness']> = {
  brand: 'playfame',
  layout: {
    activeMode: 'fe',
    boCategory: DEFAULT_BO_CATEGORY,
    leftPanelTab: 'features',
    rightPanelTab: 'chainoffer',
    showLeftPanel: true,
    showRightPanel: false,
    theme: 'light',
    accent: 'magenta',
  },
  backoffice: {
    activeView: defaultGamingFeatureView,
    accountTab: defaultAccountMainTab,
    generalInfoSubTab: defaultGeneralInfoSubTab,
    integrationsSubTab: defaultIntegrationsSubTab,
    paymentView: defaultPaymentFeatureView,
  },
}

function normalizeOptionalEnumValue<T extends string>(value: unknown, values: readonly T[], fallback: T): T {
  return typeof value === 'string' && values.includes(value as T) ? (value as T) : fallback
}

function normalizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function normalizeLeftPanelTab(value: unknown): NonNullable<StoreSnapshot['harness']>['layout']['leftPanelTab'] {
  return isLeftPanelTab(value) ? value : DEFAULT_HARNESS_SNAPSHOT.layout.leftPanelTab
}

function normalizeRightPanelTab(value: unknown): NonNullable<StoreSnapshot['harness']>['layout']['rightPanelTab'] {
  return isRightPanelTab(value) ? value : DEFAULT_HARNESS_SNAPSHOT.layout.rightPanelTab
}

function normalizeBackofficeView(value: unknown): NonNullable<StoreSnapshot['harness']>['backoffice']['activeView'] {
  return typeof value === 'string' && isGamingFeatureView(value)
    ? value
    : DEFAULT_HARNESS_SNAPSHOT.backoffice.activeView
}

function normalizeAccountTab(value: unknown): AccountMainTab {
  return typeof value === 'string' && isAccountMainTab(value) ? value : defaultAccountMainTab
}

function normalizeGeneralInfoSubTab(value: unknown): GeneralInfoSubTab {
  return typeof value === 'string' && isGeneralInfoSubTab(value) ? value : defaultGeneralInfoSubTab
}

function normalizeIntegrationsSubTab(value: unknown): IntegrationsSubTab {
  return typeof value === 'string' && isIntegrationsSubTab(value) ? value : defaultIntegrationsSubTab
}

function normalizePaymentView(value: unknown): PaymentFeatureView {
  return typeof value === 'string' && isPaymentFeatureView(value) ? value : defaultPaymentFeatureView
}

function normalizeViewportSnapshot(viewport: unknown): NonNullable<StoreSnapshot['harness']>['viewport'] | undefined {
  if (!isRecord(viewport)) return undefined

  return {
    mode: normalizeOptionalEnumValue(viewport.mode, VIEWPORT_MODE_VALUES, 'device'),
    selectedDeviceId: isNonBlankString(viewport.selectedDeviceId) ? viewport.selectedDeviceId : DEFAULT_DEVICE_ID,
    selectedFixedWidth: isPositiveSafeInteger(viewport.selectedFixedWidth) ? viewport.selectedFixedWidth : null,
  }
}

function normalizeRoutePathname(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const route = value.trim()

  return route.startsWith('/') ? route : undefined
}

/** Normalize demo-harness and backoffice state from a scenario snapshot. */
export function normalizeHarnessSnapshot(
  harness: StoreSnapshot['harness'],
): NonNullable<StoreSnapshot['harness']> | undefined {
  if (harness === undefined) return undefined

  const layout: Record<string, unknown> = isRecord(harness.layout) ? harness.layout : {}
  const backoffice: Record<string, unknown> = isRecord(harness.backoffice) ? harness.backoffice : {}
  const viewport = normalizeViewportSnapshot(harness.viewport)
  const routePathname = normalizeRoutePathname(harness.routePathname)

  const normalized: NonNullable<StoreSnapshot['harness']> = {
    brand: isBrandId(harness.brand) ? harness.brand : DEFAULT_HARNESS_SNAPSHOT.brand,
    layout: {
      activeMode: normalizeOptionalEnumValue(
        layout.activeMode,
        ACTIVE_MODE_VALUES,
        DEFAULT_HARNESS_SNAPSHOT.layout.activeMode,
      ),
      boCategory: normalizeOptionalEnumValue(
        layout.boCategory,
        BO_CATEGORY_IDS,
        DEFAULT_HARNESS_SNAPSHOT.layout.boCategory,
      ),
      leftPanelTab: normalizeLeftPanelTab(layout.leftPanelTab),
      rightPanelTab: normalizeRightPanelTab(layout.rightPanelTab),
      showLeftPanel: normalizeBoolean(layout.showLeftPanel, DEFAULT_HARNESS_SNAPSHOT.layout.showLeftPanel),
      showRightPanel: normalizeBoolean(layout.showRightPanel, DEFAULT_HARNESS_SNAPSHOT.layout.showRightPanel),
      theme: normalizeOptionalEnumValue(layout.theme, THEME_VALUES, DEFAULT_HARNESS_SNAPSHOT.layout.theme),
      accent: normalizeOptionalEnumValue(layout.accent, ACCENT_VALUES, DEFAULT_HARNESS_SNAPSHOT.layout.accent),
    },
    backoffice: {
      accountTab: normalizeAccountTab(backoffice.accountTab),
      activeView: normalizeBackofficeView(backoffice.activeView),
      generalInfoSubTab: normalizeGeneralInfoSubTab(backoffice.generalInfoSubTab),
      integrationsSubTab: normalizeIntegrationsSubTab(backoffice.integrationsSubTab),
      paymentView: normalizePaymentView(backoffice.paymentView),
    },
  }
  if (viewport !== undefined) {
    normalized.viewport = viewport
  }
  if (routePathname !== undefined) {
    normalized.routePathname = routePathname
  }

  return normalized
}

/** Extract demo-harness and backoffice state into a scenario snapshot. */
export function extractHarnessSnapshot(): NonNullable<StoreSnapshot['harness']> {
  const layoutState = useLayoutStore.getState()
  const boNavigationState = useBoNavigationStore.getState()
  const boAccountNavigationState = useBoAccountNavigationStore.getState()
  const boPaymentNavigationState = useBoPaymentNavigationStore.getState()

  return {
    brand: useBrandStore.getState().activeBrandId,
    routePathname: layoutState.currentPathname,
    layout: {
      activeMode: layoutState.activeMode,
      boCategory: layoutState.boCategory,
      leftPanelTab: layoutState.leftPanelTab,
      rightPanelTab: layoutState.rightPanelTab,
      showLeftPanel: layoutState.showLeftPanel,
      showRightPanel: layoutState.showRightPanel,
      theme: layoutState.theme,
      accent: layoutState.accent,
    },
    backoffice: {
      accountTab: boAccountNavigationState.activeTab,
      activeView: boNavigationState.activeView ?? defaultGamingFeatureView,
      generalInfoSubTab: boAccountNavigationState.generalInfoSubTab,
      integrationsSubTab: boAccountNavigationState.integrationsSubTab,
      paymentView: boPaymentNavigationState.activeView ?? defaultPaymentFeatureView,
    },
    viewport: {
      mode: layoutState.viewportMode,
      selectedDeviceId: layoutState.selectedDeviceId,
      selectedFixedWidth: layoutState.selectedFixedWidth,
    },
  }
}

/** Restore demo-harness and backoffice state, including share URL params. */
export function restoreHarnessSnapshot(harness: NonNullable<StoreSnapshot['harness']>): void {
  const viewportParams = getViewportShareParams(harness.viewport)
  const routePathname = harness.routePathname ?? useLayoutStore.getState().currentPathname
  const panelVisibility = resolveCompactFrontendPanelVisibility(harness.layout)

  useBrandStore.getState().setBrand(harness.brand)
  useLayoutStore.setState({
    activeMode: harness.layout.activeMode,
    accent: harness.layout.accent,
    boCategory: harness.layout.boCategory,
    leftPanelTab: harness.layout.leftPanelTab,
    rightPanelTab: harness.layout.rightPanelTab,
    showLeftPanel: panelVisibility.showLeftPanel,
    showRightPanel: panelVisibility.showRightPanel,
    theme: harness.layout.theme,
    currentPathname: routePathname,
  })
  useBoNavigationStore.getState().setActiveView(harness.backoffice.activeView)
  useBoAccountNavigationStore.getState().setActiveTab(harness.backoffice.accountTab ?? defaultAccountMainTab)
  useBoAccountNavigationStore
    .getState()
    .setGeneralInfoSubTab(harness.backoffice.generalInfoSubTab ?? defaultGeneralInfoSubTab)
  useBoAccountNavigationStore
    .getState()
    .setIntegrationsSubTab(harness.backoffice.integrationsSubTab ?? defaultIntegrationsSubTab)
  useBoPaymentNavigationStore.getState().setActiveView(harness.backoffice.paymentView ?? defaultPaymentFeatureView)
  restoreViewportSnapshot(harness.viewport)

  replaceDemoShareUrl({
    ...getBackofficeShareParams(harness),
    ...buildFrontendShareParams(
      {
        activeMode: harness.layout.activeMode,
        currentPathname: routePathname,
        leftPanelTab: harness.layout.leftPanelTab,
        rightPanelTab: harness.layout.rightPanelTab,
        showLeftPanel: panelVisibility.showLeftPanel,
        showRightPanel: panelVisibility.showRightPanel,
        theme: harness.layout.theme,
      },
      { brand: harness.brand },
    ),
    ...viewportParams,
  })
}

function getBackofficeShareParams(harness: NonNullable<StoreSnapshot['harness']>) {
  const accountTab = harness.backoffice.accountTab ?? defaultAccountMainTab
  return buildBackofficeShareParams({
    accountTab,
    activeMode: harness.layout.activeMode,
    activeView: harness.backoffice.activeView,
    boCategory: harness.layout.boCategory,
    generalInfoSubTab:
      accountTab === 'GeneralInfo' ? (harness.backoffice.generalInfoSubTab ?? defaultGeneralInfoSubTab) : undefined,
    integrationsSubTab:
      accountTab === 'Integrations' ? (harness.backoffice.integrationsSubTab ?? defaultIntegrationsSubTab) : undefined,
    paymentView: harness.backoffice.paymentView ?? defaultPaymentFeatureView,
  })
}

function getViewportShareParams(viewport: NonNullable<StoreSnapshot['harness']>['viewport']) {
  if (viewport === undefined) return {}

  return {
    clearViewportParams: true,
    viewportMode: viewport.mode === 'desktopPreview' ? ('desktop' as const) : ('mobile' as const),
    width: getViewportShareWidth(viewport),
  }
}

function getViewportShareWidth(
  viewport: NonNullable<NonNullable<StoreSnapshot['harness']>['viewport']>,
): number | undefined {
  return viewport.mode === 'fixedWidth' ? (viewport.selectedFixedWidth ?? undefined) : undefined
}

function restoreViewportSnapshot(viewport: NonNullable<StoreSnapshot['harness']>['viewport']): void {
  if (viewport === undefined) return

  const layoutStore = useLayoutStore.getState()
  if (viewport.mode === 'desktopPreview') {
    layoutStore.setDesktopPreview()
    return
  }
  if (viewport.mode === 'fixedWidth' && viewport.selectedFixedWidth !== null) {
    layoutStore.setFixedWidth(viewport.selectedFixedWidth)
    return
  }

  layoutStore.setSelectedDevice(viewport.selectedDeviceId)
}
