/**
 * ACH Add Bank Account Dialog
 *
 * Standard ACH bank linking via manual form entry.
 * Users enter routing number, account number, and select account type.
 *
 * PRODUCTION REFERENCE:
 * - frontend/payment-ui/libs/apps/redeem/src/feature/withdraw-sweepstake/src/feature/form/
 * - achWithdrawMethodsMap fields: fiRouting, fiAcc, fiAccType
 */

import { useEffect, useState } from 'react'
import { cn } from '@/app/utils/cn'
import { logger } from '@/shared/logger'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { Button } from '@/app/components/ui'
import type { BankAccount } from '@/app/types/bankAccount'
import { createAchBankAccount } from '@/app/utils/banking/achBankAccount'
import { m as MotionEl } from 'motion/react'

export interface ACHAddBankAccountDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (account: BankAccount) => void
}

interface ACHFormData {
  routingNumber: string
  accountNumber: string
  confirmAccountNumber: string
  accountType: 'Checking' | 'Savings'
  holderName: string
}

const INITIAL_FORM_DATA: ACHFormData = {
  routingNumber: '',
  accountNumber: '',
  confirmAccountNumber: '',
  accountType: 'Checking',
  holderName: '',
}

/** Standard ACH form dialog for adding bank accounts */
export function ACHAddBankAccountDialog({ isOpen, onClose, onSuccess }: ACHAddBankAccountDialogProps) {
  const [formData, setFormData] = useState<ACHFormData>(INITIAL_FORM_DATA)
  const [errors, setErrors] = useState<Partial<Record<keyof ACHFormData, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { clearTimeouts: clearSubmitTimer, scheduleTimeout: scheduleSubmitTimer } = useTimeoutRegistry()
  const { clearTimeouts: clearCloseTimer, scheduleTimeout: scheduleCloseTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (isOpen) return

    clearSubmitTimer()
    clearCloseTimer()
    setFormData(INITIAL_FORM_DATA)
    setErrors({})
    setIsSubmitting(false)
  }, [isOpen, clearSubmitTimer, clearCloseTimer])

  if (!isOpen) return null

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ACHFormData, string>> = {}

    if (!formData.routingNumber || formData.routingNumber.length !== 9) {
      newErrors.routingNumber = 'Routing number must be 9 digits'
    }
    if (!formData.accountNumber || formData.accountNumber.length < 4) {
      newErrors.accountNumber = 'Account number is required (min 4 digits)'
    }
    if (formData.accountNumber !== formData.confirmAccountNumber) {
      newErrors.confirmAccountNumber = 'Account numbers do not match'
    }
    if (!formData.holderName.trim()) {
      newErrors.holderName = 'Account holder name is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    logger.warn('[Mock] Standard ACH: Submitting bank account details')
    logger.warn('[Mock] Routing:', formData.routingNumber)
    logger.warn('[Mock] Account:', '****' + formData.accountNumber.slice(-4))

    clearSubmitTimer()
    scheduleSubmitTimer(() => {
      const newAccount = createAchBankAccount({
        accountIdPrefix: 'bank-ach',
        accountNumber: formData.accountNumber,
        accountType: formData.accountType,
        holderName: formData.holderName,
        routingNumber: formData.routingNumber,
      })

      logger.warn('[Mock] Bank account linked successfully via Standard ACH')
      setIsSubmitting(false)
      onSuccess(newAccount)
      setFormData(INITIAL_FORM_DATA)
    }, 1500)
  }

  const handleClose = () => {
    clearSubmitTimer()
    onClose()
    clearCloseTimer()
    scheduleCloseTimer(() => {
      setFormData(INITIAL_FORM_DATA)
      setErrors({})
      setIsSubmitting(false)
    }, 300)
  }

  const handleInputChange = (field: keyof ACHFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div data-testid='achadd-bank-account-dialog-close' className='creator-otp-dialog' onClick={handleClose}>
      <div
        data-testid='achadd-bank-account-dialog-stop-propagation'
        className='creator-add-bank-dialog__content'
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <h3 className='creator-otp-dialog__title'>Add Bank Account</h3>
        <p className='creator-otp-dialog__description'>
          Enter your bank account details for direct deposits via ACH transfer.
        </p>

        <div className='creator-ach-form__field'>
          <label className='creator-ach-form__label'>Account Holder Name</label>
          <MotionEl.input
            type='text'
            className={cn(
              'creator-add-bank-dialog__input',
              errors.holderName && 'creator-add-bank-dialog__input--error',
            )}
            placeholder='John Doe'
            value={formData.holderName}
            onChange={(e) => {
              handleInputChange('holderName', e.target.value)
            }}
            disabled={isSubmitting}
          />
          {errors.holderName && <span className='creator-ach-form__error'>{errors.holderName}</span>}
        </div>

        <div className='creator-ach-form__field'>
          <label className='creator-ach-form__label'>Routing Number</label>
          <MotionEl.input
            type='text'
            className={cn(
              'creator-add-bank-dialog__input',
              errors.routingNumber && 'creator-add-bank-dialog__input--error',
            )}
            placeholder='123456789'
            maxLength={9}
            value={formData.routingNumber}
            onChange={(e) => {
              handleInputChange('routingNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.routingNumber && <span className='creator-ach-form__error'>{errors.routingNumber}</span>}
        </div>

        <div className='creator-ach-form__field'>
          <label className='creator-ach-form__label'>Account Number</label>
          <MotionEl.input
            type='text'
            className={cn(
              'creator-add-bank-dialog__input',
              errors.accountNumber && 'creator-add-bank-dialog__input--error',
            )}
            placeholder='Enter account number'
            value={formData.accountNumber}
            onChange={(e) => {
              handleInputChange('accountNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.accountNumber && <span className='creator-ach-form__error'>{errors.accountNumber}</span>}
        </div>

        <div className='creator-ach-form__field'>
          <label className='creator-ach-form__label'>Confirm Account Number</label>
          <MotionEl.input
            type='text'
            className={cn(
              'creator-add-bank-dialog__input',
              errors.confirmAccountNumber && 'creator-add-bank-dialog__input--error',
            )}
            placeholder='Re-enter account number'
            value={formData.confirmAccountNumber}
            onChange={(e) => {
              handleInputChange('confirmAccountNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.confirmAccountNumber && (
            <span className='creator-ach-form__error'>{errors.confirmAccountNumber}</span>
          )}
        </div>

        <div className='creator-ach-form__field'>
          <label className='creator-ach-form__label'>Account Type</label>
          <div className='creator-ach-form__radio-group'>
            <label className='creator-ach-form__radio'>
              <MotionEl.input
                type='radio'
                name='accountType'
                checked={formData.accountType === 'Checking'}
                onChange={() => {
                  handleInputChange('accountType', 'Checking')
                }}
                disabled={isSubmitting}
              />
              <span>Checking</span>
            </label>
            <label className='creator-ach-form__radio'>
              <MotionEl.input
                type='radio'
                name='accountType'
                checked={formData.accountType === 'Savings'}
                onChange={() => {
                  handleInputChange('accountType', 'Savings')
                }}
                disabled={isSubmitting}
              />
              <span>Savings</span>
            </label>
          </div>
        </div>

        <p className='creator-add-bank-dialog__secure-note'>
          Your banking information is securely encrypted and transmitted.
        </p>

        <div className='creator-otp-dialog__actions'>
          <Button
            data-testid='achadd-bank-account-dialog-close-2'
            variant='outline'
            size='sm'
            onClick={handleClose}
            fullWidth
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            data-testid='achadd-bank-account-dialog-submit'
            variant='action'
            size='sm'
            onClick={handleSubmit}
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add Account'}
          </Button>
        </div>
      </div>
    </div>
  )
}
