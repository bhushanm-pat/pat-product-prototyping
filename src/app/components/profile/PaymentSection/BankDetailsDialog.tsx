/**
 * Bank Details Dialog
 *
 * Displays full bank account details in a modal dialog.
 * Shared across PaymentSection and StandardACHPaymentSection.
 */

import { Button } from '@/app/components/ui'
import type { BankAccount } from '@/app/types/bankAccount'

export interface BankDetailsDialogProps {
  isOpen: boolean
  onClose: () => void
  account: BankAccount | null
  /** Optional method label shown in details (e.g. "Standard ACH", "AeroPay") */
  methodLabel?: string
}

/** Dialog showing full bank account details */
export function BankDetailsDialog({ isOpen, onClose, account, methodLabel }: BankDetailsDialogProps) {
  if (!isOpen || !account) return null

  return (
    <div data-testid='bank-details-backdrop' className='creator-otp-dialog' onClick={onClose}>
      <div
        data-testid='bank-details-dialog-stop-propagation'
        className='creator-otp-dialog__content'
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <h3 className='creator-otp-dialog__title'>Bank Account Details</h3>

        <div className='creator-bank-details-dialog__row'>
          <span className='creator-bank-details-dialog__label'>Bank Name</span>
          <span className='creator-bank-details-dialog__value'>{account.bankName}</span>
        </div>
        <div className='creator-bank-details-dialog__row'>
          <span className='creator-bank-details-dialog__label'>Account Number</span>
          <span className='creator-bank-details-dialog__value'>{account.accountNumber}</span>
        </div>
        <div className='creator-bank-details-dialog__row'>
          <span className='creator-bank-details-dialog__label'>Account Holder</span>
          <span className='creator-bank-details-dialog__value'>{account.holderName || 'N/A'}</span>
        </div>
        <div className='creator-bank-details-dialog__row'>
          <span className='creator-bank-details-dialog__label'>Account Type</span>
          <span className='creator-bank-details-dialog__value'>{account.accountType || 'N/A'}</span>
        </div>
        {methodLabel && (
          <div className='creator-bank-details-dialog__row'>
            <span className='creator-bank-details-dialog__label'>Method</span>
            <span className='creator-bank-details-dialog__value'>{methodLabel}</span>
          </div>
        )}

        <Button data-testid='bank-details-close' variant='outline' size='sm' onClick={onClose} fullWidth>
          Close
        </Button>
      </div>
    </div>
  )
}
