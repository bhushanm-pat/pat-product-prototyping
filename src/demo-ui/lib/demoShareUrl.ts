import type { BrandId } from '@/app/brands'
import type { GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import type { LayoutStore } from '@/stores/layoutStore'
import {
  BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS,
  BACKOFFICE_SEARCH_PARAM_KEYS,
  deleteSearchParams,
  VIEWPORT_SEARCH_PARAM_KEYS,
} from '@/shared/utils/urlSearchParams'
import type {
  BoCategoryParam,
  BoAccountTabParam,
  BoViewParam,
  LeftPanelTabParam,
  RightPanelTabParam,
  ViewportModeParam,
} from '@/utils/urlParams'

type ShareParamValue = string | number | false | undefined

export interface ReplaceDemoShareUrlParams {
  backofficeCategory?: BoCategoryParam
  backofficeAccountTab?: BoAccountTabParam
  backofficeGeneralInfoSubTab?: GeneralInfoSubTab
  backofficeIntegrationsSubTab?: IntegrationsSubTab
  backofficePaymentView?: PaymentFeatureView
  backofficeView?: BoViewParam
  brand?: BrandId
  clearBackofficeDetailParams?: boolean
  clearViewportParams?: boolean
  leftPanel?: LeftPanelTabParam | false
  mode?: LayoutStore['activeMode']
  pathname?: string
  rightPanel?: RightPanelTabParam | false
  route?: string
  clearRouteParam?: boolean
  theme?: LayoutStore['theme']
  viewportMode?: ViewportModeParam
  width?: number
}

/** Updates current share URL while preserving route, dialog, viewport, and BO params. */
export function replaceDemoShareUrl(params: ReplaceDemoShareUrlParams): void {
  if (typeof window === 'undefined') return

  const url = new URL(window.location.href)
  applyDemoShareUrlParams(url, params)
  const search = url.searchParams.toString()
  window.history.replaceState(window.history.state, '', `${url.pathname}${search ? `?${search}` : ''}${url.hash}`)
}

/** Builds an absolute share URL while preserving route, dialog, viewport, and BO params. */
export function createDemoShareUrl(
  params: ReplaceDemoShareUrlParams,
  href = typeof window === 'undefined' ? 'http://localhost/' : window.location.href,
): string {
  const url = new URL(href)
  applyDemoShareUrlParams(url, params)
  return url.href
}

function applyDemoShareUrlParams(url: URL, params: ReplaceDemoShareUrlParams): void {
  if (params.pathname !== undefined) {
    url.pathname = params.pathname
  }
  if (params.mode === 'fe') {
    deleteSearchParams(url.searchParams, BACKOFFICE_SEARCH_PARAM_KEYS)
  } else if (params.clearBackofficeDetailParams === true) {
    deleteSearchParams(url.searchParams, BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS)
  }
  if (params.clearViewportParams === true) {
    deleteSearchParams(url.searchParams, VIEWPORT_SEARCH_PARAM_KEYS)
  }
  if (params.clearRouteParam === true) {
    url.searchParams.delete('r')
  }
  setSearchParam(url.searchParams, 'b', params.brand)
  setSearchParam(url.searchParams, 'm', params.mode)
  setSearchParam(url.searchParams, 'lp', params.leftPanel)
  setSearchParam(url.searchParams, 'rp', params.rightPanel)
  setSearchParam(url.searchParams, 't', themeParam(params.theme))
  setSearchParam(url.searchParams, 'boc', params.backofficeCategory)
  setSearchParam(url.searchParams, 'boat', params.backofficeAccountTab)
  setSearchParam(url.searchParams, 'boag', params.backofficeGeneralInfoSubTab)
  setSearchParam(url.searchParams, 'boai', params.backofficeIntegrationsSubTab)
  setSearchParam(url.searchParams, 'bop', params.backofficePaymentView)
  setSearchParam(url.searchParams, 'bov', params.backofficeView)
  setSearchParam(url.searchParams, 'r', params.route)
  setSearchParam(url.searchParams, 'w', params.width)
  setSearchParam(url.searchParams, 'vm', params.viewportMode)
}

function setSearchParam(searchParams: URLSearchParams, key: string, value: ShareParamValue): void {
  if (value === undefined) return
  searchParams.set(key, value === false ? '0' : String(value))
}

function themeParam(theme: LayoutStore['theme'] | undefined): 'd' | 'l' | undefined {
  if (theme === undefined) return undefined
  return theme === 'dark' ? 'd' : 'l'
}
