/**
 * Standard ACH Redeem Bank Flow
 *
 * Bank account selection and linking for SC redemptions using traditional ACH form.
 * Users can select existing accounts or manually enter new bank details.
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

import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { cn } from '@/app/utils/cn'
import { Button } from '@/app/components/ui'
import { useBankAccountActions, useBankAccountData } from '@/app/stores/core/useBankAccountStore'
import type { BankAccount } from '@/app/types/bankAccount'
import { createAchBankAccount } from '@/app/utils/banking/achBankAccount'
import '@/app/styles/redeem-dialog.css'
import { m as MotionEl } from 'motion/react'
import { logger } from '@/shared/logger'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

export interface StandardACHRedeemFlowProps {
  /** Callback when a bank account is selected for redemption */
  onBankSelected: (account: BankAccount) => void
  /** Callback to go back to previous screen */
  onBack: () => void
}

/* -----------------------------------------------------------------------------
 * Standard ACH Form Data
 * -------------------------------------------------------------------------- */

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

/* -----------------------------------------------------------------------------
 * Main Component: Standard ACH Redeem Flow
 * -------------------------------------------------------------------------- */

/**
 * Renders the Standard ACHRedeem Flow mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function StandardACHRedeemFlow({ onBankSelected, onBack }: StandardACHRedeemFlowProps) {
  const { bankAccounts, redemptionAccountId } = useBankAccountData()
  const { addBankAccount } = useBankAccountActions()
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState<ACHFormData>(INITIAL_FORM_DATA)
  const [errors, setErrors] = useState<Partial<Record<keyof ACHFormData, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { clearTimeouts: clearSubmitTimer, scheduleTimeout: scheduleSubmitTimer } = useTimeoutRegistry()

  const hasAccounts = bankAccounts.length > 0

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

  const handleSubmitNewAccount = () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    logger.warn('[Mock] Standard ACH Redeem: Submitting bank account details')

    clearSubmitTimer()
    scheduleSubmitTimer(() => {
      const newAccount = createAchBankAccount({
        accountIdPrefix: 'bank-ach-redeem',
        accountNumber: formData.accountNumber,
        accountType: formData.accountType,
        holderName: formData.holderName,
        routingNumber: formData.routingNumber,
      })

      logger.warn('[Mock] Bank account added via Standard ACH for redemption')
      addBankAccount(newAccount)
      setIsSubmitting(false)
      onBankSelected(newAccount)
    }, 1500)
  }

  const handleInputChange = (field: keyof ACHFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  // If showing the add form (either no accounts or user clicked add)
  if (showAddForm || !hasAccounts) {
    return (
      <div className='redeem-flow'>
        {/* Method Badge */}
        <div className='redeem-flow__method-badge'>
          <span>Standard ACH</span>
        </div>

        <h3 className='redeem-flow__title'>Add Bank Account</h3>
        <p className='redeem-flow__description'>Enter your bank account details for ACH transfer.</p>

        {/* Account Holder Name */}
        <div className='redeem-flow__field'>
          <label className='redeem-flow__label'>Account Holder Name</label>
          <MotionEl.input
            type='text'
            className={cn('redeem-flow__input', errors.holderName && 'redeem-flow__input--error')}
            placeholder='John Doe'
            value={formData.holderName}
            onChange={(e) => {
              handleInputChange('holderName', e.target.value)
            }}
            disabled={isSubmitting}
          />
          {errors.holderName && <span className='redeem-flow__error'>{errors.holderName}</span>}
        </div>

        {/* Routing Number */}
        <div className='redeem-flow__field'>
          <label className='redeem-flow__label'>Routing Number</label>
          <MotionEl.input
            type='text'
            className={cn('redeem-flow__input', errors.routingNumber && 'redeem-flow__input--error')}
            placeholder='123456789'
            maxLength={9}
            value={formData.routingNumber}
            onChange={(e) => {
              handleInputChange('routingNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.routingNumber && <span className='redeem-flow__error'>{errors.routingNumber}</span>}
        </div>

        {/* Account Number */}
        <div className='redeem-flow__field'>
          <label className='redeem-flow__label'>Account Number</label>
          <MotionEl.input
            type='text'
            className={cn('redeem-flow__input', errors.accountNumber && 'redeem-flow__input--error')}
            placeholder='Enter account number'
            value={formData.accountNumber}
            onChange={(e) => {
              handleInputChange('accountNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.accountNumber && <span className='redeem-flow__error'>{errors.accountNumber}</span>}
        </div>

        {/* Confirm Account Number */}
        <div className='redeem-flow__field'>
          <label className='redeem-flow__label'>Confirm Account Number</label>
          <MotionEl.input
            type='text'
            className={cn('redeem-flow__input', errors.confirmAccountNumber && 'redeem-flow__input--error')}
            placeholder='Re-enter account number'
            value={formData.confirmAccountNumber}
            onChange={(e) => {
              handleInputChange('confirmAccountNumber', e.target.value.replace(/\D/g, ''))
            }}
            disabled={isSubmitting}
          />
          {errors.confirmAccountNumber && <span className='redeem-flow__error'>{errors.confirmAccountNumber}</span>}
        </div>

        {/* Account Type */}
        <div className='redeem-flow__field'>
          <label className='redeem-flow__label'>Account Type</label>
          <div className='redeem-flow__radio-group'>
            <label className='redeem-flow__radio'>
              <MotionEl.input
                type='radio'
                name='redeemAccountType'
                checked={formData.accountType === 'Checking'}
                onChange={() => {
                  handleInputChange('accountType', 'Checking')
                }}
                disabled={isSubmitting}
              />
              <span>Checking</span>
            </label>
            <label className='redeem-flow__radio'>
              <MotionEl.input
                type='radio'
                name='redeemAccountType'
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

        <p className='redeem-flow__secure-note'>
          <ShieldCheck size={14} aria-hidden='true' />
          Your banking information is securely encrypted.
        </p>

        <div className='redeem-flow__actions'>
          <Button
            data-testid='ach-redeem-back'
            variant='outline'
            size='sm'
            onClick={() => {
              if (hasAccounts) {
                setShowAddForm(false)
              } else {
                onBack()
              }
            }}
            fullWidth
            disabled={isSubmitting}
          >
            {hasAccounts ? 'Back to Accounts' : 'Back'}
          </Button>
          <Button
            data-testid='standard-achredeem-flow-submit-new-account'
            variant='action'
            size='sm'
            onClick={handleSubmitNewAccount}
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Continue'}
          </Button>
        </div>
      </div>
    )
  }

  // Show bank account selection list
  return (
    <div className='redeem-flow'>
      {/* Method Badge */}
      <div className='redeem-flow__method-badge'>
        <span>Standard ACH</span>
      </div>

      <h3 className='redeem-flow__title'>Select Bank Account</h3>
      <p className='redeem-flow__description'>Choose where to receive your cash prize.</p>

      <div className='redeem-flow__banks'>
        {bankAccounts.map((account) => (
          <MotionEl.button
            data-testid='standard-achredeem-flow-bank-selected'
            key={account.accountId}
            type='button'
            className='redeem-flow__bank-item'
            onClick={() => {
              onBankSelected(account)
            }}
          >
            <img src='/assets/images/icons/bank.svg' alt={account.bankName} className='redeem-flow__bank-logo' />
            <span>
              {account.bankName} {account.accountNumber}
              {account.accountId === redemptionAccountId && (
                <span className='redeem-flow__last-used'> (Last used)</span>
              )}
            </span>
          </MotionEl.button>
        ))}
      </div>

      <MotionEl.button
        data-testid='standard-achredeem-flow-show-add-form'
        type='button'
        className='redeem-flow__add-link'
        onClick={() => {
          setShowAddForm(true)
        }}
      >
        + Add Bank Account
      </MotionEl.button>

      <Button
        data-testid='standard-achredeem-flow-back'
        variant='outline'
        size='sm'
        onClick={onBack}
        fullWidth
        className='mt-4'
      >
        Back
      </Button>
    </div>
  )
}

export default StandardACHRedeemFlow
