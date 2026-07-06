/**
 * Standard ACH Payment Section
 *
 * Bank account management using traditional ACH form entry.
 * Users manually enter routing number, account number, and select account type.
 *
 * PRODUCTION REFERENCE:
 * - frontend/payment-ui/libs/apps/redeem/src/feature/withdraw-sweepstake/src/feature/form/
 * - achWithdrawMethodsMap fields: fiRouting, fiAcc, fiAccType
 *
 * Key differences from AeroPay variant:
 * - Manual form entry instead of widget-based linking
 * - User enters routing/account numbers directly
 * - No phone verification or OTP required
 * - No third-party AeroSync widget
 */

import { BasePaymentSection, type BasePaymentSectionProps, type PaymentSectionConfig } from './BasePaymentSection'
import { ACHAddBankAccountDialog } from './ACHAddBankAccountDialog'

export type StandardACHPaymentSectionProps = BasePaymentSectionProps

const standardACHPaymentSectionConfig: PaymentSectionConfig = {
  testIdPrefix: 'standard-achpayment-section',
  subtitle: 'Bank account for receiving creator earnings via ACH transfer',
  methodBadge: 'Standard ACH',
  bankDetailsMethodLabel: 'Standard ACH',
  AddDialog: ACHAddBankAccountDialog,
  addLogMessage: '[Mock] Opening Standard ACH bank account form',
  addSuccessLogPrefix: '[Mock] New bank account added via Standard ACH:',
}

/**
 * Renders the Standard ACHPayment Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const StandardACHPaymentSection = ({
  ref,
  ...props
}: StandardACHPaymentSectionProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  return <BasePaymentSection ref={ref} config={standardACHPaymentSectionConfig} {...props} />
}

StandardACHPaymentSection.displayName = 'StandardACHPaymentSection'

export default StandardACHPaymentSection
