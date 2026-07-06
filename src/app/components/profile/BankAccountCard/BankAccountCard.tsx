/**
 * BankAccountCard Component
 *
 * Displays a bank account with masked details and action buttons.
 *
 * PRODUCTION REFERENCE:
 * - payment-ui/libs/shared/feature/aeropay-routes/src/feature/switch-bank-route/src/lib/index.tsx
 * - payment-ui/libs/apps/payment/src/feature/main/src/shared/ui/provider-button/
 *
 * @example
 * ```tsx
 * <BankAccountCard
 *   account={bankAccount}
 *   isDefault={true}
 *   onSetDefault={() => handleSetDefault(account)}
 *   onViewDetails={() => handleViewDetails(account)}
 * />
 * ```
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { Button } from '@/app/components/ui'
import type { BankAccount } from '@/app/types/bankAccount'
import '@/app/styles/creator/creator-profile.css'

export interface BankAccountCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Bank account data */
  account: BankAccount
  /** Whether this is the default payout account */
  isDefault?: boolean
  /** Whether this account is currently selected */
  isSelected?: boolean
  /** Callback when "Set as Default" is clicked */
  onSetDefault?: () => void
  /** Callback when "View Details" is clicked */
  onViewDetails?: () => void
  /** Callback when "Change" is clicked (for default account) */
  onChange?: () => void
  /** Whether to show the default badge */
  showDefaultBadge?: boolean
  /** Whether actions are disabled */
  disabled?: boolean
}

/**
 * Get bank logo URL based on bank name
 * In production, this would use AeroPay's logo CDN
 */
function getBankLogoUrl(): string {
  // Use a generic bank icon for the mock
  return '/assets/images/icons/bank.svg'
}

/**
 * BankAccountCard displays a single bank account with actions.
 * Matches production provider-button styling pattern.
 */
export const BankAccountCard = ({
  ref,
  account,
  isDefault = false,
  isSelected = false,
  onSetDefault,
  onViewDetails,
  onChange,
  showDefaultBadge = true,
  disabled = false,
  className,
  ...props
}: BankAccountCardProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const hasActions = isDefault ? onChange || onViewDetails : onSetDefault

  return (
    <div
      ref={ref}
      className={cn(
        'creator-bank-account-card',
        isSelected && 'creator-bank-account-card--selected',
        isDefault && 'creator-bank-account-card--default',
        className,
      )}
      {...props}
    >
      {/* Bank info row */}
      <div className='creator-bank-account-card__info'>
        <img src={getBankLogoUrl()} alt={account.bankName} className='creator-bank-account-card__logo' />
        <div className='creator-bank-account-card__details'>
          <div className='creator-bank-account-card__name-row'>
            <span className='creator-bank-account-card__name'>
              {account.bankName} {account.accountNumber}
            </span>
            {isDefault && showDefaultBadge && <span className='creator-bank-account-card__default-badge'>Default</span>}
          </div>
          {account.holderName && <span className='creator-bank-account-card__holder'>{account.holderName}</span>}
        </div>
      </div>

      {/* Actions row - below the info */}
      {hasActions && (
        <div className='creator-bank-account-card__actions'>
          {isDefault ? (
            <>
              {onChange && (
                <Button
                  data-testid='bank-account-change'
                  variant='outline'
                  size='sm'
                  onClick={onChange}
                  disabled={disabled}
                >
                  Change
                </Button>
              )}
              {onViewDetails && (
                <Button
                  data-testid='bank-account-card-view-details'
                  variant='outline'
                  size='sm'
                  onClick={onViewDetails}
                  disabled={disabled}
                >
                  View Details
                </Button>
              )}
            </>
          ) : (
            onSetDefault && (
              <Button
                data-testid='bank-account-card-set-default'
                variant='outline'
                size='sm'
                onClick={onSetDefault}
                disabled={disabled}
              >
                Set as Default
              </Button>
            )
          )}
        </div>
      )}
    </div>
  )
}

BankAccountCard.displayName = 'BankAccountCard'

export default BankAccountCard
