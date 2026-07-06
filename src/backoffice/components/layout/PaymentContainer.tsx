/**
 * PaymentContainer Component
 * Main layout wrapper for the Payment category in the Backoffice mock.
 * Uses full viewport (below demo-ui topbar) with [data-bo] scoping for styles.
 *
 * Provides the Payment layout with:
 * - Sticky header with brand navigation
 * - Payment sidebar with feature navigation
 * - Main content area with routed views
 */

import React from 'react'
import { BOLayout } from './BOLayout'
import { PaymentContentRouter } from '../pages/payment/PaymentContentRouter'

/**
 * Wraps all backoffice Payment content with the Payment layout.
 * Uses BOLayout for header/sidebar and PaymentContentRouter for content.
 */
export const PaymentContainer: React.FC = () => {
  return (
    <BOLayout>
      <PaymentContentRouter />
    </BOLayout>
  )
}
