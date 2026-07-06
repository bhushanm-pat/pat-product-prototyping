import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import {
  CurrencyRateView,
  RedeemPolicyView,
  TransactionLimitsView,
} from '@/backoffice/components/pages/payment/TransactionRulesPage.views'

interface TransactionRulesPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Transaction Rules Page mock UI surface.
 *
 * @param props - Active transaction-rules subview to render.
 * @returns JSX for the selected transaction-rules view.
 */
export function TransactionRulesPage({ view }: TransactionRulesPageProps) {
  switch (view) {
    case 'TransactionLimitsView':
      return <TransactionLimitsView />
    case 'RedeemPolicyView':
      return <RedeemPolicyView />
    case 'CurrencyRateView':
      return <CurrencyRateView />
    default:
      return <TransactionLimitsView />
  }
}
