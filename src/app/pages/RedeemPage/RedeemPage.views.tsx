import { m as MotionEl } from 'motion/react'

import {
  BalanceDescription,
  CryptoInfoBanner,
  PendingRedemptions,
  RedemptionOption,
} from '@/app/components/dialogs/RedeemDialog/RedeemDialogParts'
import {
  formatCurrency,
  MIN_CASH_PRIZE,
  MIN_GIFT_CARDS,
  MOCK_PENDING_REDEMPTIONS,
} from '@/app/components/dialogs/RedeemDialog/redeemDialogUtils'
import { Button } from '@/app/components/ui/Button'
import type { BankAccount } from '@/app/types/bankAccount'

interface MobileHeaderProps {
  title: string
  onBack: () => void
}

interface RedeemPageLogoProps {
  brandLabel: string
  brandLogo: string
}

interface RedeemMainViewProps {
  scBalance: number
  unplayedBalance: number
  redeemableBalance: number
  onGiftCardsClick: () => void
  onCashPrizeClick: () => void
  onViewHistory: () => void
}

interface GiftCardsFlowViewProps {
  onBack: () => void
}

interface ConfirmRedemptionViewProps {
  parsedAmount: number
  selectedAccount: BankAccount
  isProcessing: boolean
  onBack: () => void
  onConfirm: () => void
}

interface SuccessViewProps {
  parsedAmount: number
  selectedAccount?: BankAccount
  onDone: () => void
}

/**
 * Renders the mobile redeem page header with its back action.
 *
 * @param props - Header rendering props.
 * @param props.title - Active flow title shown in the page header.
 * @param props.onBack - Callback fired when the back button is selected.
 * @returns Redeem page header markup.
 */
export function MobileHeader({ title, onBack }: MobileHeaderProps) {
  return (
    <header className='redeem-page__header'>
      <MotionEl.button
        data-testid='redeem-page-back'
        type='button'
        className='redeem-page__back-button'
        onClick={onBack}
        aria-label='Go back'
      >
        {/* Production uses arrow-back.svg with #ECC3FF fill */}
        <img src='/assets/images/icons/arrow-back.svg' alt='' aria-hidden='true' />
      </MotionEl.button>
      <h2 className='redeem-page__title'>{title}</h2>
    </header>
  )
}

/**
 * Renders the active brand logo above the redeem page header.
 *
 * @param props - Logo rendering props.
 * @param props.brandLabel - Accessible label for the brand logo image.
 * @param props.brandLogo - Public image path for the active brand logo.
 * @returns Redeem page brand logo markup.
 */
export function RedeemPageLogo({ brandLabel, brandLogo }: RedeemPageLogoProps) {
  return (
    <div className='redeem-page__logo'>
      <img src={brandLogo} alt={brandLabel} />
    </div>
  )
}

/**
 * Renders the main redeem options view with balances and pending redemptions.
 *
 * @param props - Main view rendering props.
 * @param props.scBalance - Current SC wallet balance.
 * @param props.unplayedBalance - SC balance that is not yet redeemable.
 * @param props.redeemableBalance - SC balance available for redemption.
 * @param props.onGiftCardsClick - Callback fired when gift-card redemption is selected.
 * @param props.onCashPrizeClick - Callback fired when cash-prize redemption is selected.
 * @param props.onViewHistory - Callback fired when redemption history is selected.
 * @returns Main redeem page content.
 */
export function RedeemMainView({
  scBalance,
  unplayedBalance,
  redeemableBalance,
  onGiftCardsClick,
  onCashPrizeClick,
  onViewHistory,
}: RedeemMainViewProps) {
  return (
    <div className='redeem-page__body'>
      <BalanceDescription scBalance={scBalance} unplayed={unplayedBalance} redeemable={redeemableBalance} />

      <CryptoInfoBanner />

      <div className='redeem-options'>
        <RedemptionOption
          data-testid='redeem-page-gift-cards-click'
          buttonVariant='action'
          buttonTextWrap
          icon='giftCards'
          imageClassName='redeem-option__image redeem-option__image--gift'
          title='Gift Cards'
          subtitle='Will be emailed to your verified email'
          buttonText='REDEEM GIFT CARDS'
          minAmount={MIN_GIFT_CARDS}
          processingTime='Processing time: Up to 48 hours'
          onClick={onGiftCardsClick}
          disabled={redeemableBalance < MIN_GIFT_CARDS}
        />
        <RedemptionOption
          data-testid='redeem-page-cash-prize-click'
          buttonVariant='action'
          buttonTextWrap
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

      <PendingRedemptions
        historyPresentation='button'
        historyTestId='redeem-page-view-history'
        redemptions={MOCK_PENDING_REDEMPTIONS}
        onViewHistory={onViewHistory}
      />
    </div>
  )
}

/**
 * Renders the user-facing gift-card redemption placeholder.
 *
 * @param props - Gift-card view rendering props.
 * @param props.onBack - Callback fired when returning to redemption options.
 * @returns Gift-card flow content.
 */
export function GiftCardsFlowView({ onBack }: GiftCardsFlowViewProps) {
  return (
    <div className='redeem-flow'>
      <h3 className='redeem-flow__title'>Gift Cards</h3>
      <p className='redeem-flow__description'>
        Choose a digital gift card for delivery to your verified email. Available brands and final delivery details are
        confirmed before submission.
      </p>
      <Button data-testid='redeem-page-flow' variant='outline' size='sm' onClick={onBack} fullWidth>
        Back to Redemption Options
      </Button>
    </div>
  )
}

/**
 * Renders the cash-prize confirmation view for the selected bank account.
 *
 * @param props - Confirmation rendering props.
 * @param props.parsedAmount - Redemption amount formatted from shell state.
 * @param props.selectedAccount - Bank account selected for the redemption.
 * @param props.isProcessing - Whether a mocked redemption request is currently processing.
 * @param props.onBack - Callback fired when returning to bank selection.
 * @param props.onConfirm - Callback fired when submitting the redemption.
 * @returns Confirm redemption content.
 */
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
          data-testid='redeem-page-flow-2'
          variant='outline'
          size='sm'
          onClick={onBack}
          fullWidth
          disabled={isProcessing}
        >
          Back
        </Button>
        <Button
          data-testid='redeem-page-confirm'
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

/**
 * Renders the submitted redemption success state.
 *
 * @param props - Success view rendering props.
 * @param props.parsedAmount - Redemption amount submitted by the user.
 * @param props.selectedAccount - Bank account that will receive the funds.
 * @param props.onDone - Callback fired when leaving the success view.
 * @returns Success confirmation content.
 */
export function SuccessView({ parsedAmount, selectedAccount, onDone }: SuccessViewProps) {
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
      <Button data-testid='redeem-page-done' variant='action' size='sm' onClick={onDone} fullWidth>
        Done
      </Button>
    </div>
  )
}
