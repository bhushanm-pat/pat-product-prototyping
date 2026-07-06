import { useBrandStore } from '@/app/brands/brandStore'
import type { AccountMainTab, GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import type { PaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore, type FeatureView } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { useLayoutStore, type LayoutStore, type RightPanelTab } from '@/stores/layoutStore'
import type { BoAccountTabParam, BoViewParam } from '@/utils/urlParamTypes'
import { getAppTabForBackofficeView } from '@/demo-ui/lib/demoTourBackofficeMappings'
import { APP_TOUR_SHORTCUTS, BACKOFFICE_TOUR_SHORTCUTS } from '@/demo-ui/lib/demoTourShortcutDefinitions'

export { APP_TOUR_SHORTCUTS, BACKOFFICE_TOUR_SHORTCUTS } from '@/demo-ui/lib/demoTourShortcutDefinitions'

export type AppTourShortcut = {
  description: string
  label: string
  proof: string
  rightPanelTab: RightPanelTab
  shortLabel: string
  surfaceLabel: 'App lab'
}

export type BackofficeTourShortcut = {
  description: string
  id: string
  label: string
  proof: string
  shortLabel: string
  surfaceLabel: 'Backoffice'
} & (
  | {
      accountTab: AccountMainTab
      boCategory: 'account'
      generalInfoSubTab?: GeneralInfoSubTab
      integrationsSubTab?: IntegrationsSubTab
      urlAccountTab: BoAccountTabParam
    }
  | {
      boCategory: 'gaming-features'
      urlView: BoViewParam
      view: FeatureView
    }
  | {
      boCategory: 'payment'
      paymentView: PaymentFeatureView
    }
)

export type DemoTourStop =
  | {
      id: string
      kind: 'app'
      shortcut: AppTourShortcut
      step: number
    }
  | {
      id: string
      kind: 'backoffice'
      shortcut: BackofficeTourShortcut
      step: number
    }

export interface DemoTourActiveState {
  accountTab: AccountMainTab
  activeMode: LayoutStore['activeMode']
  activeView: FeatureView | null
  boCategory: LayoutStore['boCategory']
  generalInfoSubTab: GeneralInfoSubTab
  integrationsSubTab: IntegrationsSubTab
  paymentView: PaymentFeatureView | null
  rightPanelTab: RightPanelTab
  showRightPanel: boolean
}

export const DEMO_TOUR_STOPS: readonly DemoTourStop[] = [
  createAppTourStop(1, 'chainoffer'),
  createBackofficeTourStop(2, 'chainofferstemplates'),
  createAppTourStop(3, 'randomreward'),
  createBackofficeTourStop(4, 'randomrewardtemplates'),
  createAppTourStop(5, 'freereward-preview'),
  createBackofficeTourStop(6, 'rewardtemplates'),
  createAppTourStop(7, 'questline'),
  createBackofficeTourStop(8, 'qltemplates'),
  createAppTourStop(9, 'tournaments'),
  createBackofficeTourStop(10, 'tournamenttemplates'),
  createAppTourStop(11, 'loyalty'),
  createBackofficeTourStop(12, 'loyaltysystems'),
  createAppTourStop(13, 'lottery'),
  createBackofficeTourStop(14, 'lotteries'),
  createAppTourStop(15, 'collectibles'),
  createBackofficeTourStop(16, 'collectiblescollections'),
  createBackofficeTourStop(17, 'account-address'),
  createBackofficeTourStop(18, 'payment-risk-redemption'),
]

type OpenAppTourShortcutOptions = { isCompactTopbar?: boolean }

/** Opens an app-side tour target by restoring the FE workbench and selecting the matching simulator. */
export function openAppTourShortcut(shortcut: AppTourShortcut, options: OpenAppTourShortcutOptions = {}): void {
  const layoutStore = useLayoutStore.getState()
  const isCompactTopbar = options.isCompactTopbar === true

  layoutStore.setActiveMode('fe')
  layoutStore.setLeftPanel(!isCompactTopbar)
  layoutStore.setLeftPanelTab('features')
  layoutStore.setRightPanel(true)
  layoutStore.setRightPanelTab(shortcut.rightPanelTab)

  replaceTourUrl({
    b: useBrandStore.getState().activeBrandId,
    lp: isCompactTopbar ? '0' : 'features',
    m: 'fe',
    r: layoutStore.currentPathname !== '/' ? layoutStore.currentPathname : undefined,
    rp: shortcut.rightPanelTab,
    t: themeParam(layoutStore.theme),
  })
}

/** Opens one stop from the ordered employee tour path. */
export function openDemoTourStop(stop: DemoTourStop, options: OpenAppTourShortcutOptions = {}): void {
  if (stop.kind === 'app') openAppTourShortcut(stop.shortcut, options)
  else openBackofficeTourShortcut(stop.shortcut)
}

/** Returns the ordered employee-tour stop matching current app/BO state. */
export function getActiveDemoTourStop(state: DemoTourActiveState): DemoTourStop | null {
  return DEMO_TOUR_STOPS.find((stop) => isDemoTourStopActive(stop, state)) ?? null
}

/** Returns the active app/BO shortcut even when it is outside the ordered employee tour path. */
export function getActiveTourShortcut(state: DemoTourActiveState): AppTourShortcut | BackofficeTourShortcut | null {
  if (state.activeMode === 'fe') {
    if (!state.showRightPanel) return null
    return APP_TOUR_SHORTCUTS.find((shortcut) => shortcut.rightPanelTab === state.rightPanelTab) ?? null
  }
  return BACKOFFICE_TOUR_SHORTCUTS.find((shortcut) => isBackofficeTourShortcutActive(shortcut, state)) ?? null
}

/** Returns the next ordered employee-tour stop, or the first stop when no current stop matches. */
export function getNextDemoTourStop(state: DemoTourActiveState): DemoTourStop {
  const activeIndex = DEMO_TOUR_STOPS.findIndex((stop) => isDemoTourStopActive(stop, state))
  if (activeIndex < 0) return DEMO_TOUR_STOPS[0] as DemoTourStop

  return DEMO_TOUR_STOPS[(activeIndex + 1) % DEMO_TOUR_STOPS.length] as DemoTourStop
}

/** Checks whether a tour stop is represented by current app/BO state. */
export function isDemoTourStopActive(stop: DemoTourStop, state: DemoTourActiveState): boolean {
  return stop.kind === 'app'
    ? state.activeMode === 'fe' && state.showRightPanel && state.rightPanelTab === stop.shortcut.rightPanelTab
    : isBackofficeTourShortcutActive(stop.shortcut, state)
}

/** Returns the app simulator that corresponds to the current BO view, when known. */
export function getMatchingAppTourShortcutForBackofficeView(activeView: FeatureView | null): AppTourShortcut | null {
  if (activeView === null) return null

  const rightPanelTab = getAppTabForBackofficeView(activeView)
  if (rightPanelTab === undefined) return null

  return APP_TOUR_SHORTCUTS.find((shortcut) => shortcut.rightPanelTab === rightPanelTab) ?? null
}

/** Opens a backoffice tour target by selecting the requested BO category and detail view. */
export function openBackofficeTourShortcut(shortcut: BackofficeTourShortcut): void {
  const layoutStore = useLayoutStore.getState()

  layoutStore.setActiveMode('bo')
  layoutStore.setBOCategory(shortcut.boCategory)

  switch (shortcut.boCategory) {
    case 'account':
      openAccountBackofficeTourShortcut(shortcut, layoutStore.theme)
      return
    case 'gaming-features':
      openGamingBackofficeTourShortcut(shortcut, layoutStore.theme)
      return
    case 'payment':
      openPaymentBackofficeTourShortcut(shortcut, layoutStore.theme)
      return
  }
}

function createAppTourStop(step: number, rightPanelTab: RightPanelTab): DemoTourStop {
  const shortcut = APP_TOUR_SHORTCUTS.find((candidate) => candidate.rightPanelTab === rightPanelTab)
  if (shortcut === undefined) {
    throw new Error(`Missing app tour shortcut: ${rightPanelTab}`)
  }

  return {
    id: `app-${rightPanelTab}`,
    kind: 'app',
    shortcut,
    step,
  }
}

function createBackofficeTourStop(step: number, id: BackofficeTourShortcut['id']): DemoTourStop {
  const shortcut = BACKOFFICE_TOUR_SHORTCUTS.find((candidate) => candidate.id === id)
  if (shortcut === undefined) {
    throw new Error(`Missing Backoffice tour shortcut: ${id}`)
  }

  return {
    id: `bo-${id}`,
    kind: 'backoffice',
    shortcut,
    step,
  }
}

function isBackofficeTourShortcutActive(shortcut: BackofficeTourShortcut, state: DemoTourActiveState): boolean {
  if (state.activeMode !== 'bo' || state.boCategory !== shortcut.boCategory) return false

  switch (shortcut.boCategory) {
    case 'account':
      return (
        state.accountTab === shortcut.accountTab &&
        (shortcut.generalInfoSubTab === undefined || state.generalInfoSubTab === shortcut.generalInfoSubTab) &&
        (shortcut.integrationsSubTab === undefined || state.integrationsSubTab === shortcut.integrationsSubTab)
      )
    case 'gaming-features':
      return state.activeView === shortcut.view
    case 'payment':
      return state.paymentView === shortcut.paymentView
  }
}

function openAccountBackofficeTourShortcut(
  shortcut: Extract<BackofficeTourShortcut, { boCategory: 'account' }>,
  theme: LayoutStore['theme'],
): void {
  const accountStore = useBoAccountNavigationStore.getState()
  accountStore.setActiveTab(shortcut.accountTab)
  if (shortcut.generalInfoSubTab !== undefined) {
    accountStore.setGeneralInfoSubTab(shortcut.generalInfoSubTab)
  }
  if (shortcut.integrationsSubTab !== undefined) {
    accountStore.setIntegrationsSubTab(shortcut.integrationsSubTab)
  }

  replaceTourUrl({
    b: useBrandStore.getState().activeBrandId,
    boag: shortcut.generalInfoSubTab,
    boai: shortcut.integrationsSubTab,
    boat: shortcut.urlAccountTab,
    boc: 'account',
    m: 'bo',
    t: themeParam(theme),
  })
}

function openGamingBackofficeTourShortcut(
  shortcut: Extract<BackofficeTourShortcut, { boCategory: 'gaming-features' }>,
  theme: LayoutStore['theme'],
): void {
  useBoNavigationStore.getState().setActiveView(shortcut.view)

  replaceTourUrl({
    b: useBrandStore.getState().activeBrandId,
    boc: 'gaming',
    bov: shortcut.urlView,
    m: 'bo',
    t: themeParam(theme),
  })
}

function openPaymentBackofficeTourShortcut(
  shortcut: Extract<BackofficeTourShortcut, { boCategory: 'payment' }>,
  theme: LayoutStore['theme'],
): void {
  useBoPaymentNavigationStore.getState().setActiveView(shortcut.paymentView)

  replaceTourUrl({
    b: useBrandStore.getState().activeBrandId,
    boc: 'payment',
    bop: shortcut.paymentView,
    m: 'bo',
    t: themeParam(theme),
  })
}

function themeParam(theme: LayoutStore['theme']): 'd' | 'l' {
  return theme === 'dark' ? 'd' : 'l'
}

function replaceTourUrl(params: Record<string, string | undefined>): void {
  if (typeof window === 'undefined') return

  const url = new URL(window.location.href)
  url.pathname = '/'
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined) return
    searchParams.set(key, value)
  })
  copyCurrentViewportParams(url.searchParams, searchParams)

  const search = searchParams.toString()
  window.history.replaceState(window.history.state, '', `${url.pathname}${search ? `?${search}` : ''}${url.hash}`)
}

function copyCurrentViewportParams(source: URLSearchParams, target: URLSearchParams): void {
  const width = source.get('w')
  const viewportMode = source.get('vm')

  if (width !== null && Number.isSafeInteger(Number(width)) && Number(width) > 0) {
    target.set('w', width)
  }
  if (viewportMode === 'mobile' || viewportMode === 'desktop') {
    target.set('vm', viewportMode)
  }
}
