import { Button } from '@/app/components/ui/Button'
import type { BankAccount } from '@/app/types/bankAccount'

import { BalanceDescription, CryptoInfoBanner, PendingRedemptions, RedemptionOption } from './RedeemDialogParts'
import {
  formatCurrency,
  MIN_CASH_PRIZE,
  MIN_GIFT_CARDS,
  MOCK_PENDING_REDEMPTIONS,
  MOCK_USER_EMAIL,
} from './redeemDialogUtils'

interface RedeemMainViewProps {
  brandLogo: string
  brandLabel: string
  scBalance: number
  unplayedBalance: number
  redeemableBalance: number
  onGiftCardsClick: () => void
  onCashPrizeClick: () => void
  onViewHistory: () => void
}

/** Main redemption landing view with balances, options, and pending requests. */
export function RedeemMainView({
  brandLogo,
  brandLabel,
  scBalance,
  unplayedBalance,
  redeemableBalance,
  onGiftCardsClick,
  onCashPrizeClick,
  onViewHistory,
}: RedeemMainViewProps) {
  return (
    <>
      <div className='redeem-dialog__logo'>
        <img src={brandLogo} alt={brandLabel} />
      </div>

      <div className='redeem-dialog__body'>
        <BalanceDescription scBalance={scBalance} unplayed={unplayedBalance} redeemable={redeemableBalance} />

        <CryptoInfoBanner />

        <div className='redeem-options'>
          <RedemptionOption
            data-testid='redeem-dialog-gift-cards-click'
            icon='giftCards'
            title='Gift Cards'
            subtitle={`Will be emailed to ${MOCK_USER_EMAIL}`}
            buttonText='REDEEM GIFT CARDS'
            minAmount={MIN_GIFT_CARDS}
            processingTime='Processing time: Up to 48 hours'
            onClick={onGiftCardsClick}
            disabled={redeemableBalance < MIN_GIFT_CARDS}
          />
          <RedemptionOption
            data-testid='redeem-dialog-cash-prize-click'
            icon='cashPrize'
            title='Cash Prize'
            subtitle='Redeemable to your bank account'
            buttonText='REDEEM CASH PRIZE'
            minAmount={MIN_CASH_PRIZE}
            processingTime='Processing time: 3-5 business days'
            onClick={onCashPrizeClick}
            disabled={redeemableBalance < MIN_CASH_PRIZE}
          />
        </div>

        <PendingRedemptions redemptions={MOCK_PENDING_REDEMPTIONS} onViewHistory={onViewHistory} />
      </div>
    </>
  )
}

/** Placeholder view for the mocked Prizeout gift-card flow. */
export function GiftCardsFlowView({ onBack }: { onBack: () => void }) {
  return (
    <div className='redeem-flow'>
      <h3 className='redeem-flow__title'>Gift Cards</h3>
      <p className='redeem-flow__description'>
        The Prizeout widget would open here to select gift cards. This is a third-party integration.
      </p>
      <Button data-testid='redeem-dialog-flow' variant='outline' size='sm' onClick={onBack} fullWidth>
        Back to Redemption Options
      </Button>
    </div>
  )
}

interface ConfirmRedemptionViewProps {
  parsedAmount: number
  selectedAccount: BankAccount
  isProcessing: boolean
  onBack: () => void
  onConfirm: () => void
}

/** Confirmation view for selected bank-account redemption. */
export function ConfirmRedemptionView({
  parsedAmount,
  selectedAccount,
  isProcessing,
  onBack,
  onConfirm,
}: ConfirmRedemptionViewProps) {
  return (
    <div className='redeem-flow'>
      <h3 className='redeem-flow__title'>Confirm Redemption</h3>

      <div className='redeem-flow__confirm-details'>
        <div className='redeem-flow__confirm-row'>
          <span>Amount:</span>
          <span className='redeem-flow__confirm-value'>SC {formatCurrency(parsedAmount)}</span>
        </div>
        <div className='redeem-flow__confirm-row'>
          <span>Cash Value:</span>
          <span className='redeem-flow__confirm-value'>{`$${formatCurrency(parsedAmount)}`}</span>
        </div>
        <div className='redeem-flow__confirm-row'>
          <span>Bank:</span>
          <span className='redeem-flow__confirm-value'>
            {selectedAccount.bankName} {selectedAccount.accountNumber}
          </span>
        </div>
      </div>

      <p className='redeem-flow__note'>Redemptions typically process within 3-5 business days.</p>

      <div className='redeem-flow__actions'>
        <Button
          data-testid='redeem-dialog-flow-2'
          variant='outline'
          size='sm'
          onClick={onBack}
          fullWidth
          disabled={isProcessing}
        >
          Back
        </Button>
        <Button
          data-testid='redeem-dialog-confirm'
          variant='action'
          size='sm'
          onClick={onConfirm}
          fullWidth
          disabled={isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Confirm Redemption'}
        </Button>
      </div>
    </div>
  )
}

interface SuccessViewProps {
  parsedAmount: number
  selectedAccount?: BankAccount
  onClose: () => void
}

/** Success state shown after a mocked redemption submission. */
export function SuccessView({ parsedAmount, selectedAccount, onClose }: SuccessViewProps) {
  return (
    <div className='redeem-flow redeem-flow--success'>
      <div className='redeem-flow__success-icon'>✓</div>
      <h3 className='redeem-flow__title'>Redemption Submitted!</h3>
      <p className='redeem-flow__description'>
        Your redemption of SC {formatCurrency(parsedAmount)} ({`$${formatCurrency(parsedAmount)}`}) has been submitted.
      </p>
      <p className='redeem-flow__description'>
        Funds will be deposited to {selectedAccount?.bankName} {selectedAccount?.accountNumber} within 3-5 business
        days.
      </p>
      <Button data-testid='redeem-dialog-close' variant='action' size='sm' onClick={onClose} fullWidth>
        Done
      </Button>
    </div>
  )
}
