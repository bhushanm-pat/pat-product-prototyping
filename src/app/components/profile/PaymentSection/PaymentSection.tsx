/**
 * PaymentSection Component
 *
 * Displays the payment/bank account management section on the creator profile page.
 * Only visible to creators with dealId > 0.
 *
 * PRODUCTION REFERENCE:
 * - 3rd-party/prd/creator-bank-details.md (User Story 1)
 * - payment-ui/libs/shared/feature/aeropay-routes/src/feature/switch-bank-route/
 *
 * States:
 * 1. No bank accounts - Shows "No bank account added" + Add button
 * 2. Bank accounts but no default - Shows list with "Set as Default" buttons
 * 3. Default set - Shows default prominently + other accounts below
 *
 * PERSISTENCE:
 * This component uses the shared useBankAccountStore to persist changes.
 * Adding bank accounts and setting defaults will be reflected in RedeemDialog
 * and other features that use the same store.
 *
 * @example
 * ```tsx
 * <PaymentSection />
 * ```
 */

import { BasePaymentSection, type BasePaymentSectionProps, type PaymentSectionConfig } from './BasePaymentSection'
import { AddBankAccountDialog } from './AddBankAccountDialog'

export type PaymentSectionProps = BasePaymentSectionProps

const paymentSectionConfig: PaymentSectionConfig = {
  testIdPrefix: 'payment-section',
  subtitle: 'Bank account for receiving creator earnings',
  AddDialog: AddBankAccountDialog,
  addLogMessage: '[Mock] Opening bank account linking flow',
  addSuccessLogPrefix: '[Mock] New bank account added:',
}

/**
 * PaymentSection displays bank account management for creators.
 * Implements User Story 1 from creator-bank-details.md
 */
export const PaymentSection = ({
  ref,
  ...props
}: PaymentSectionProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  return <BasePaymentSection ref={ref} config={paymentSectionConfig} {...props} />
}

PaymentSection.displayName = 'PaymentSection'

export default PaymentSection
