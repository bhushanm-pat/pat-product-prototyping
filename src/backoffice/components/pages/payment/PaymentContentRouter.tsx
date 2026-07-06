/**
 * Payment Content Router
 * Routes all Payment category views to their respective page components.
 *
 * Structure matches Retool production Payments/MainContainer view routing.
 * Uses currentViewKey pattern to render the correct component.
 */

import React, { type ComponentType } from 'react'
import {
  defaultPaymentFeatureView,
  isPaymentFeatureView,
  paymentViewToRenderer,
  type PaymentFeatureView,
  type PaymentViewRenderer,
} from '@/backoffice/config/paymentNavigation'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'

// Page Components
import { OfferTemplatesPage } from './OfferTemplatesPage'
import { ProvidersPage } from './ProvidersPage'
import { PurchaseOrdersPage } from './PurchaseOrdersPage'
import { RedemptionQueuesPage } from './RedemptionQueuesPage'
import { TransactionRulesPage } from './TransactionRulesPage'
import { BlacklistPage } from './BlacklistPage'
import { PaymentEventsPage } from './PaymentEventsPage'
import { SecurityPage } from './SecurityPage'
import { AccountSettingsPage } from './AccountSettingsPage'
import { ReprocessRedeemsPage } from './ReprocessRedeemsPage'
import { DepositBonusPage } from './DepositBonusPage'
import { SendEmailPage } from './SendEmailPage'
/**
 * Maps each payment renderer ownership kind to its page component.
 */
const rendererComponentMap: Record<PaymentViewRenderer, ComponentType<{ view: PaymentFeatureView }>> = {
  offerTemplates: OfferTemplatesPage,
  paymentProviders: ProvidersPage,
  purchaseOrders: PurchaseOrdersPage,
  redemptionQueues: RedemptionQueuesPage,
  transactionRules: TransactionRulesPage,
  security: SecurityPage,
  accountSettings: AccountSettingsPage,
  reprocessRedeems: ReprocessRedeemsPage,
  blacklist: BlacklistPage,
  depositBonus: DepositBonusPage,
  sendEmail: SendEmailPage,
  paymentEvents: PaymentEventsPage,
}

/**
 * Payment Content Router Component
 * Renders the appropriate page component based on the active view
 */
export const PaymentContentRouter: React.FC = () => {
  const activeView = useBoPaymentNavigationStore((state) => state.activeView)

  // Default to OfferTemplateView if no view is selected
  const currentView: string = activeView ?? defaultPaymentFeatureView

  if (!isPaymentFeatureView(currentView)) {
    return (
      <div className='p-6'>
        <div className='flex items-start gap-2 p-4 bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg'>
          <span className='text-lg'>⚠️</span>
          <span className='text-sm text-bo-amber-500'>Unknown view: {currentView}</span>
        </div>
      </div>
    )
  }

  const PageComponent = rendererComponentMap[paymentViewToRenderer[currentView]]

  return (
    <div className='p-6'>
      <PageComponent view={currentView} />
    </div>
  )
}

export default PaymentContentRouter
