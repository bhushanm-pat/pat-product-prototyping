/**
 * Switch Bank Dialog
 *
 * Shows when user clicks "Change" on their default payout account.
 * Displays list of linked accounts to select a new default.
 * Shared across all payment section variants.
 */

import { Button } from '@/app/components/ui'
import { logger } from '@/shared/logger'
import type { BankAccount } from '@/app/types/bankAccount'
import { m as MotionEl } from 'motion/react'

export interface SwitchBankDialogProps {
  isOpen: boolean
  onClose: () => void
  accounts: BankAccount[]
  currentDefault: BankAccount | null
  onSelectAccount: (account: BankAccount) => void
}

/** Dialog for switching the default payout account */
export function SwitchBankDialog({
  isOpen,
  onClose,
  accounts,
  currentDefault,
  onSelectAccount,
}: SwitchBankDialogProps) {
  if (!isOpen) return null

  const otherAccounts = accounts.filter((a) => a.accountId !== currentDefault?.accountId)

  return (
    <div data-testid='switch-bank-backdrop' className='creator-otp-dialog' onClick={onClose}>
      <div
        data-testid='switch-bank-dialog-stop-propagation'
        className='creator-otp-dialog__content'
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <h3 className='creator-otp-dialog__title'>Switch Payout Account</h3>
        <p className='creator-otp-dialog__description'>Select a different account for receiving payouts.</p>

        {otherAccounts.length === 0 ? (
          <p className='creator-payment-section__empty-text'>No other accounts available.</p>
        ) : (
          <div className='creator-bank-accounts-list'>
            {otherAccounts.map((account) => (
              <MotionEl.button
                data-testid='switch-bank-select'
                key={account.accountId}
                type='button'
                className='creator-add-bank-dialog__bank-item'
                onClick={() => {
                  logger.warn(`[Mock] Switching default payout to ${account.bankName}`)
                  onSelectAccount(account)
                  onClose()
                }}
              >
                <img
                  src='/assets/images/icons/bank.svg'
                  alt={account.bankName}
                  className='creator-add-bank-dialog__bank-logo'
                />
                <span>
                  {account.bankName} {account.accountNumber}
                </span>
              </MotionEl.button>
            ))}
          </div>
        )}

        <Button data-testid='switch-bank-close' variant='outline' size='sm' onClick={onClose} fullWidth>
          Cancel
        </Button>
      </div>
    </div>
  )
}
