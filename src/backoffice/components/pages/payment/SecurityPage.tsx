/**
 * Security Page
 * Handles 3DS security views from the Payment sidebar.
 */

import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { Dynamic3dsCheckView, MassUpdateAccount3dsView } from '@/backoffice/components/pages/payment/SecurityPage.views'

interface SecurityPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Security Page mock UI surface.
 *
 * @param props - Active security subview to render.
 * @returns JSX for the selected security view.
 */
export function SecurityPage({ view }: SecurityPageProps) {
  switch (view) {
    case 'Dynamic3dsCheckView':
      return <Dynamic3dsCheckView />
    case 'MassUpdateAccount3dsView':
      return <MassUpdateAccount3dsView />
    default:
      return <Dynamic3dsCheckView />
  }
}
