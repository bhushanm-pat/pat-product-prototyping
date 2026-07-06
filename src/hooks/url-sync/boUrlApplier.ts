/**
 * Backoffice URL State Applier
 *
 * Applies backoffice URL parameters to backoffice-owned stores.
 *
 * @module hooks/url-sync/boUrlApplier
 */

import { isBoAccountTabId, isBoEditorId, isBoMapType, isBoViewId, type UrlParams } from '@/utils/urlParams'
import { isGeneralInfoSubTab, isIntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import { BO_ACCOUNT_TAB_PARAM_TO_TAB } from '@/backoffice/config/accountUrlParams'
import { BO_VIEW_PARAM_TO_FEATURE_VIEW } from '@/backoffice/config/gamingUrlParams'
import { isPaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { useBoUrlStateStore } from '@/backoffice/stores/boUrlStateStore'

/**
 * Applies URL parameters to backoffice-owned stores only.
 *
 * @param params - Parsed URL parameters.
 */
export function applyBoStoreParams(params: Partial<UrlParams>) {
  const boStore = useBoUrlStateStore.getState()

  applyGamingViewParam(params)
  applyPaymentViewParam(params)

  if (params.boe !== undefined && isBoEditorId(params.boe)) {
    boStore.setInitialEditor(params.boe)
  }

  if (params.bomt !== undefined && isBoMapType(params.bomt)) {
    boStore.setInitialMapType(params.bomt)
  }

  applyAccountParams(params)
}

function applyGamingViewParam(params: Partial<UrlParams>): void {
  if (params.bov !== undefined && isBoViewId(params.bov)) {
    useBoNavigationStore.getState().setActiveView(BO_VIEW_PARAM_TO_FEATURE_VIEW[params.bov])
  }
}

function applyPaymentViewParam(params: Partial<UrlParams>): void {
  if (params.bop !== undefined && isPaymentFeatureView(params.bop)) {
    useBoPaymentNavigationStore.getState().setActiveView(params.bop)
  }
}

function applyAccountParams(params: Partial<UrlParams>): void {
  const accountStore = useBoAccountNavigationStore.getState()

  if (params.boat !== undefined && isBoAccountTabId(params.boat)) {
    accountStore.setActiveTab(BO_ACCOUNT_TAB_PARAM_TO_TAB[params.boat])
  }

  if (params.boag !== undefined && isGeneralInfoSubTab(params.boag)) {
    accountStore.setGeneralInfoSubTab(params.boag)
  }

  if (params.boai !== undefined && isIntegrationsSubTab(params.boai)) {
    accountStore.setIntegrationsSubTab(params.boai)
  }
}
