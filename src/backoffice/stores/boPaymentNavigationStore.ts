/**
 * Backoffice Payment Navigation Store
 * Manages active view state for the Payment sidebar navigation.
 * Structure matches retool/remote-admin/apps/admin/Payments/sidebar.rsx
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  defaultPaymentExpandedGroups,
  defaultPaymentFeatureView,
  paymentViewToGroup,
} from '@/backoffice/config/paymentNavigation'
import type { PaymentFeatureGroup, PaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { createGroupedNavigationStore, type GroupedNavigationState } from '@/backoffice/stores/groupedNavigationStore'

export type { PaymentFeatureGroup, PaymentFeatureView } from '@/backoffice/config/paymentNavigation'

type BOPaymentNavigationState = GroupedNavigationState<PaymentFeatureGroup, PaymentFeatureView>

/**
 * Provides the use Bo Payment Navigation Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useBoPaymentNavigationStore = create<BOPaymentNavigationState>(
  createGroupedNavigationStore<PaymentFeatureGroup, PaymentFeatureView>({
    defaultExpandedGroups: defaultPaymentExpandedGroups,
    defaultView: defaultPaymentFeatureView,
    viewToGroup: paymentViewToGroup,
  }),
)

/** Selector hook for common navigation state */
export const useBoPaymentNavigation = () =>
  useBoPaymentNavigationStore(
    useShallow((state) => ({
      expandedGroups: state.expandedGroups,
      activeView: state.activeView,
      toggleGroup: state.toggleGroup,
      setActiveView: state.setActiveView,
    })),
  )
