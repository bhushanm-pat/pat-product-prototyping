import { m } from 'motion/react'
import { ArrowLeft } from 'lucide-react'

import { Button, type ButtonVariant } from '@/app/components/ui/Button'

import type { PendingRedemption } from './redeemDialogUtils'
import { formatCurrency } from './redeemDialogUtils'

interface BalanceDescriptionProps {
  scBalance: number
  unplayed: number
  redeemable: number
}

/** Shows total, unplayed, and redeemable SC balances. */
export function BalanceDescription({ scBalance, unplayed, redeemable }: BalanceDescriptionProps) {
  return (
    <div className='redeem-balance-description'>
      <div className='redeem-balance-row'>
        <span>Sweepstakes Coins Balance</span>
        <b className='redeem-balance-value'>SC {formatCurrency(scBalance)}</b>
      </div>
      <div className='redeem-balance-row'>
        <span>Unplayed</span>
        <b className='redeem-balance-value'>SC {formatCurrency(unplayed)}</b>
      </div>
      <div className='redeem-balance-row'>
        <span>Redeemable</span>
        <b className='redeem-balance-value redeem-balance-value--redeemable'>SC {formatCurrency(redeemable)}</b>
      </div>
    </div>
  )
}

/** Explains crypto redemption restrictions. */
export function CryptoInfoBanner() {
  return (
    <div className='redeem-crypto-info'>
      <svg
        xmlns='http://www.w3.org/2000/svg'
        width='16'
        height='16'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='redeem-crypto-info__icon'
      >
        <circle cx='12' cy='12' r='10' />
        <path d='M12 16v-4' />
        <path d='M12 8h.01' />
      </svg>
      <span>Sweepstake Coins earned using crypto can only be redeemed with crypto.</span>
    </div>
  )
}

interface RedemptionOptionProps {
  buttonTextWrap?: boolean
  buttonVariant?: ButtonVariant
  icon: 'giftCards' | 'cashPrize'
  imageClassName?: string
  title: string
  subtitle: string
  buttonText: string
  minAmount: number
  processingTime: string
  onClick: () => void
  disabled?: boolean
  'data-testid'?: string
}

interface RedeemOptionImageProps {
  className?: string
  icon: RedemptionOptionProps['icon']
}

/** Shared artwork for gift-card and cash-prize redemption options. */
export function RedeemOptionImage({ className = 'redeem-option__image', icon }: RedeemOptionImageProps) {
  if (icon === 'giftCards') {
    return <img src='/assets/images/redeem/gift-cards-v3.webp' alt='Gift Cards' className={className} />
  }

  return <img src='/assets/images/redeem/cash-prize-v2.webp' alt='Cash Prize' className={className} />
}

/** Option card for gift-card or cash-prize redemption paths. */
export function RedemptionOption({
  buttonTextWrap = false,
  buttonVariant,
  icon,
  imageClassName,
  title,
  subtitle,
  buttonText,
  minAmount,
  processingTime,
  onClick,
  disabled = false,
  'data-testid': testId = 'redeem-option-select',
}: RedemptionOptionProps) {
  return (
    <div className={`redeem-option ${disabled ? 'redeem-option--disabled' : ''}`}>
      <RedeemOptionImage icon={icon} className={imageClassName} />
      <h4 className='redeem-option__title'>{title}</h4>
      <p className='redeem-option__subtitle'>{subtitle}</p>
      <Button
        data-testid={testId}
        variant={buttonVariant ?? (icon === 'giftCards' ? 'outline' : 'action')}
        size='sm'
        onClick={onClick}
        disabled={disabled}
        fullWidth
        textWrap={buttonTextWrap}
        className='redeem-option__button'
      >
        {buttonText}
      </Button>
      <p className='redeem-option__min'>Available to redeem must be minimum SC {minAmount.toFixed(2)}</p>
      <p className='redeem-option__processing'>{processingTime}</p>
    </div>
  )
}

interface PendingRedemptionsProps {
  historyPresentation?: 'button' | 'link'
  historyTestId?: string
  redemptions: readonly PendingRedemption[]
  onViewHistory: () => void
}

/** Lists pending redemptions and entry point to redemption history. */
export function PendingRedemptions({
  historyPresentation = 'link',
  historyTestId = 'redeem-dialog-view-history',
  redemptions,
  onViewHistory,
}: PendingRedemptionsProps) {
  return (
    <div className='redeem-pending'>
      <h5 className='redeem-pending__title'>Pending Redemptions</h5>
      {redemptions.length === 0 ? (
        <p className='redeem-pending__empty'>You have no pending redemptions</p>
      ) : (
        <div className='redeem-pending__list'>
          {redemptions.map((redemption) => (
            <div key={redemption.id} className='redeem-pending__item'>
              <span>SC {formatCurrency(redemption.amount)}</span>
              <span className='redeem-pending__status'>{redemption.status}</span>
            </div>
          ))}
        </div>
      )}
      {historyPresentation === 'button' ? (
        <div className='redeem-pending__history-button-container'>
          <Button data-testid={historyTestId} variant='outline-muted' size='xs' textWrap onClick={onViewHistory}>
            VIEW OLDER REDEMPTION REQUESTS
          </Button>
        </div>
      ) : (
        <m.button
          data-testid={historyTestId}
          type='button'
          className='redeem-pending__history-link'
          onClick={onViewHistory}
        >
          VIEW OLDER REDEMPTION REQUESTS
        </m.button>
      )}
    </div>
  )
}

interface MobileHeaderProps {
  title: string
  onBack: () => void
}

/** Mobile full-page redeem header with back navigation. */
export function MobileHeader({ title, onBack }: MobileHeaderProps) {
  return (
    <header className='redeem-dialog__mobile-header'>
      <m.button
        data-testid='redeem-dialog-back'
        type='button'
        className='redeem-dialog__back-button'
        onClick={onBack}
        aria-label='Go back'
      >
        <ArrowLeft size={24} />
      </m.button>
      <h2 className='redeem-dialog__mobile-title'>{title}</h2>
    </header>
  )
}
