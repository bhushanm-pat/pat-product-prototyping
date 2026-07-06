import type { GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import { getBoAccountTabParam } from '@/backoffice/config/accountUrlParams'
import type { AccountMainTab } from '@/backoffice/config/accountNavigation'
import { getBoViewParamForFeatureView } from '@/backoffice/config/gamingUrlParams'
import type { GamingFeatureView } from '@/backoffice/config/gamingNavigation'
import type { PaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { BACKOFFICE_NAVIGATION_STALE_PARAM_KEYS, deleteSearchParams } from '@/shared/utils/urlSearchParams'
import type { BoAccountTabParam, BoCategoryParam, BoViewParam } from '@/utils/urlParams'

interface AccountBackofficeUrlOptions {
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
}

interface BackofficeUrlParams {
  accountTab?: BoAccountTabParam
  category: BoCategoryParam
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
  paymentView?: PaymentFeatureView
  view?: BoViewParam
}

/** Syncs manual Gaming Backoffice navigation into the share URL. */
export function syncGamingBackofficeUrl(view: GamingFeatureView): void {
  const viewParam = getBoViewParamForFeatureView(view)
  if (viewParam === undefined) return

  replaceBackofficeUrl({ category: 'gaming', view: viewParam })
}

/** Syncs manual Account Backoffice navigation into the share URL. */
export function syncAccountBackofficeUrl(tab: AccountMainTab, options: AccountBackofficeUrlOptions = {}): void {
  replaceBackofficeUrl({
    accountTab: getBoAccountTabParam(tab),
    category: 'account',
    generalInfoSubTab: tab === 'GeneralInfo' ? options.generalInfoSubTab : undefined,
    integrationsSubTab: tab === 'Integrations' ? options.integrationsSubTab : undefined,
  })
}

/** Syncs manual Payment Backoffice navigation into the share URL. */
export function syncPaymentBackofficeUrl(view: PaymentFeatureView): void {
  replaceBackofficeUrl({ category: 'payment', paymentView: view })
}

function replaceBackofficeUrl(params: BackofficeUrlParams): void {
  if (typeof window === 'undefined') return

  const url = new URL(window.location.href)
  url.pathname = '/'
  deleteSearchParams(url.searchParams, BACKOFFICE_NAVIGATION_STALE_PARAM_KEYS)
  url.searchParams.set('m', 'bo')
  url.searchParams.set('boc', params.category)
  setOptionalSearchParam(url.searchParams, 'bov', params.view)
  setOptionalSearchParam(url.searchParams, 'bop', params.paymentView)
  setOptionalSearchParam(url.searchParams, 'boat', params.accountTab)
  setOptionalSearchParam(url.searchParams, 'boag', params.generalInfoSubTab)
  setOptionalSearchParam(url.searchParams, 'boai', params.integrationsSubTab)

  const search = url.searchParams.toString()
  window.history.replaceState(window.history.state, '', `${url.pathname}${search.length > 0 ? `?${search}` : ''}`)
}

function setOptionalSearchParam(searchParams: URLSearchParams, key: string, value: string | undefined): void {
  if (value === undefined) return
  searchParams.set(key, value)
}
