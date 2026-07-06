/**
 * Layout URL State Applier
 *
 * Applies URL parameters owned by the harness layout and brand selectors.
 *
 * @module hooks/url-sync/layoutApplier
 */

import {
  isBoAccountTabId,
  isBoCategoryId,
  isBoViewId,
  isBrandId,
  isLeftPanelTab,
  isRightPanelTab,
  isViewportModeId,
  type UrlParams,
} from '@/utils/urlParams'
import { useBrandStore } from '@/app/brands'
import { isGeneralInfoSubTab, isIntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import { isPaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { useLayoutStore } from '@/stores/layoutStore'
import { isCompactPanelViewport } from '@/demo-ui/lib/compactPanelState'

const BO_CATEGORY_PARAM_MAP = {
  gaming: 'gaming-features',
  account: 'account',
  payment: 'payment',
} as const

function applyPanelParams(store: ReturnType<typeof useLayoutStore.getState>, params: Partial<UrlParams>): void {
  if (isCompactPanelViewport() && opensLeftPanel(params.lp) && opensRightPanel(params.rp)) {
    applyLeftPanelParam(store, params.lp)
    applyRightPanelParam(store, params.rp)
    store.setLeftPanel(false)
    return
  }

  applyLeftPanelParam(store, params.lp)
  applyRightPanelParam(store, params.rp)
}

function applyLeftPanelParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['lp']): void {
  if (value === undefined) return
  if (typeof value === 'boolean') {
    store.setLeftPanel(value)
    return
  }
  if (isLeftPanelTab(value)) {
    store.setLeftPanel(true)
    store.setLeftPanelTab(value)
  }
}

function applyRightPanelParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['rp']): void {
  if (value === undefined) return
  if (typeof value === 'boolean') {
    store.setRightPanel(value)
    return
  }
  if (isRightPanelTab(value)) {
    store.setRightPanel(true)
    store.setRightPanelTab(value)
  }
}

function opensLeftPanel(value: UrlParams['lp']): boolean {
  return value === true || (typeof value === 'string' && isLeftPanelTab(value))
}

function opensRightPanel(value: UrlParams['rp']): boolean {
  return value === true || (typeof value === 'string' && isRightPanelTab(value))
}

function applyViewportModeParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['vm']): void {
  if (value === undefined || !isViewportModeId(value)) return

  if (value === 'desktop') {
    store.setDesktopPreview()
    return
  }

  const currentStore = useLayoutStore.getState()
  if (currentStore.selectedFixedWidth !== null) {
    currentStore.setFixedWidth(currentStore.selectedFixedWidth)
    return
  }

  currentStore.setSelectedDevice(currentStore.selectedDeviceId)
}

function applyBrandParam(value: UrlParams['b']): void {
  if (value !== undefined && isBrandId(value)) {
    useBrandStore.getState().setBrand(value)
  }
}

function applyThemeParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['t']): void {
  if (value !== undefined) {
    store.setTheme(value === 'd' ? 'dark' : 'light')
  }
}

function applyWidthParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['w']): void {
  if (value !== undefined && value > 0) {
    store.setFixedWidth(value)
  }
}

function applyBoCategoryParam(store: ReturnType<typeof useLayoutStore.getState>, value: UrlParams['boc']): void {
  if (value !== undefined && isBoCategoryId(value)) {
    store.setBOCategory(BO_CATEGORY_PARAM_MAP[value])
  }
}

/**
 * Applies layout and brand URL parameters to their owning stores.
 *
 * @param params - Parsed URL parameters.
 */
export function applyLayoutParams(params: Partial<UrlParams>) {
  const store = useLayoutStore.getState()
  const targetMode = params.m ?? store.activeMode

  applyBrandParam(params.b)

  if (params.m !== undefined) {
    store.setActiveMode(params.m)
  }

  if (targetMode === 'fe') {
    applyPanelParams(store, params)
  }

  applyThemeParam(store, params.t)
  applyWidthParam(store, params.w)
  applyViewportModeParam(store, params.vm)
  applyBoCategoryParam(store, params.boc)
}

/**
 * Applies layout state implied by backoffice view URL parameters.
 *
 * @param params - Parsed URL parameters.
 */
export function applyBackofficeLayoutParams(params: Partial<UrlParams>) {
  const inferredCategory = getBackofficeCategoryFromDetailParams(params)
  if (inferredCategory === undefined) return

  const layoutStore = useLayoutStore.getState()
  layoutStore.setActiveMode('bo')

  if (params.boc === undefined) {
    layoutStore.setBOCategory(inferredCategory)
  }
}

function getBackofficeCategoryFromDetailParams(params: Partial<UrlParams>) {
  if (params.bov !== undefined && isBoViewId(params.bov)) return 'gaming-features'
  if (params.bop !== undefined && isPaymentFeatureView(params.bop)) return 'payment'
  if (params.boat !== undefined && isBoAccountTabId(params.boat)) return 'account'
  if (params.boag !== undefined && isGeneralInfoSubTab(params.boag)) return 'account'
  if (params.boai !== undefined && isIntegrationsSubTab(params.boai)) return 'account'

  return undefined
}
