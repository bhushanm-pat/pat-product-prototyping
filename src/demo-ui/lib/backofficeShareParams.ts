import type { AccountMainTab, GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import { getBoAccountTabParam } from '@/backoffice/config/accountUrlParams'
import { getBackofficeCategoryParam, type BOCategory } from '@/backoffice/config/boCategories'
import { getBoViewParamForFeatureView } from '@/backoffice/config/gamingUrlParams'
import type { PaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import type { ActiveMode } from '@/stores/layoutStore'
import type { ReplaceDemoShareUrlParams } from '@/demo-ui/lib/demoShareUrl'

interface BackofficeShareState {
  accountTab?: AccountMainTab
  activeMode: ActiveMode
  activeView: FeatureView | null
  boCategory: BOCategory
  generalInfoSubTab?: GeneralInfoSubTab
  integrationsSubTab?: IntegrationsSubTab
  paymentView?: PaymentFeatureView | null
}

type BackofficeShareParams = Pick<
  ReplaceDemoShareUrlParams,
  | 'backofficeAccountTab'
  | 'backofficeCategory'
  | 'backofficeGeneralInfoSubTab'
  | 'backofficeIntegrationsSubTab'
  | 'backofficePaymentView'
  | 'backofficeView'
  | 'clearBackofficeDetailParams'
>

/**
 * Builds canonical Backoffice share URL params from a BO navigation snapshot.
 *
 * @param state - Active BO category plus category-specific navigation state.
 * @returns Share URL params for the Backoffice state, or no params outside BO mode.
 */
export function buildBackofficeShareParams(state: BackofficeShareState): Partial<BackofficeShareParams> {
  if (state.activeMode !== 'bo') return {}

  return {
    ...buildAccountBackofficeShareParams(state),
    backofficeCategory: getBackofficeCategoryParam(state.boCategory),
    backofficePaymentView: state.boCategory === 'payment' ? (state.paymentView ?? undefined) : undefined,
    backofficeView:
      state.boCategory === 'gaming-features' && state.activeView !== null
        ? getBoViewParamForFeatureView(state.activeView)
        : undefined,
    clearBackofficeDetailParams: true,
  }
}

function buildAccountBackofficeShareParams(state: BackofficeShareState): Partial<BackofficeShareParams> {
  if (state.boCategory !== 'account' || state.accountTab === undefined) return {}

  return {
    backofficeAccountTab: getBoAccountTabParam(state.accountTab),
    backofficeGeneralInfoSubTab: state.accountTab === 'GeneralInfo' ? state.generalInfoSubTab : undefined,
    backofficeIntegrationsSubTab: state.accountTab === 'Integrations' ? state.integrationsSubTab : undefined,
  }
}
