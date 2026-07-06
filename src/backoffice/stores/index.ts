/**
 * Backoffice Stores
 * BO-specific state management for the Gaming Features mock
 */

export { useBoNavigationStore, useBoNavigation, type FeatureGroup, type FeatureView } from './boNavigationStore'
export {
  useBoAccountNavigationStore,
  useBoAccountNavigation,
  type AccountMainTab,
  type GeneralInfoSubTab,
  type IntegrationsSubTab,
  ACCOUNT_MAIN_TABS,
  GENERAL_INFO_SUB_TABS,
  INTEGRATIONS_SUB_TABS,
} from './boAccountNavigationStore'
export {
  useBoPaymentNavigationStore,
  useBoPaymentNavigation,
  type PaymentFeatureGroup,
  type PaymentFeatureView,
} from './boPaymentNavigationStore'
