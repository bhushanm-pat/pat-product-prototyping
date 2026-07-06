/**
 * Add Bank Account Dialog
 *
 * Mock version of the bank linking flow used in PaymentSection.
 * Multi-step wizard: phone -> OTP -> bank selection -> bank login -> success.
 *
 * PRODUCTION REFERENCE:
 * - payment-ui/libs/shared/feature/aeropay-routes/src/feature/new-route/
 */

import { useEffect, useState } from 'react'
import { Button } from '@/app/components/ui'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { logger } from '@/shared/logger'
import type { BankAccount } from '@/app/types/bankAccount'
import { m as MotionEl } from 'motion/react'
import {
  MOCK_BANKS,
  createMockLinkedBankAccount,
  type MockBank,
} from '@/app/components/profile/PaymentSection/addBankAccountModel'

export interface AddBankAccountDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (account: BankAccount) => void
}

/** Multi-step add bank account dialog */
export function AddBankAccountDialog({ isOpen, onClose, onSuccess }: AddBankAccountDialogProps) {
  const [step, setStep] = useState<'phone' | 'otp' | 'widget' | 'bankLogin' | 'success'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [selectedBank, setSelectedBank] = useState<MockBank | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  // Flow timers (phone/otp/bankLogin/success) are cleared together when the
  // user closes or the dialog hides; the close-reset timer lives in its own
  // registry so clearing flow timers never cancels the post-close reset.
  const { scheduleTimeout: scheduleFlowTimeout, clearTimeouts: clearFlowTimers } = useTimeoutRegistry()
  const { scheduleTimeout: scheduleCloseTimeout, clearTimeouts: clearCloseTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (isOpen) return

    clearFlowTimers()
    clearCloseTimer()
    setStep('phone')
    setPhone('')
    setOtp('')
    setSelectedBank(null)
    setIsLoading(false)
  }, [isOpen, clearFlowTimers, clearCloseTimer])

  if (!isOpen) return null

  const handlePhoneSubmit = () => {
    if (phone.length >= 10) {
      setIsLoading(true)
      logger.warn(`[Mock] registerPaymentUserAccount - Sending OTP to ${phone}`)
      scheduleFlowTimeout(() => {
        setIsLoading(false)
        setStep('otp')
      }, 1000)
    }
  }

  const handleOtpSubmit = () => {
    if (otp.length === 6) {
      setIsLoading(true)
      logger.warn(`[Mock] confirmPaymentUserAccount - Verifying OTP: ${otp}`)
      scheduleFlowTimeout(() => {
        setIsLoading(false)
        logger.warn('[Mock] Opening AeroSync Widget...')
        setStep('widget')
      }, 1000)
    }
  }

  const handleBankSelect = (bank: MockBank) => {
    setSelectedBank(bank)
    logger.warn(`[Mock] AeroSync Widget - User selected bank: ${bank.name}`)
    setStep('bankLogin')
  }

  const handleBankLogin = () => {
    if (!selectedBank) return
    setIsLoading(true)
    logger.warn(`[Mock] AeroSync Widget - User logging into ${selectedBank.name}...`)
    scheduleFlowTimeout(() => {
      logger.warn('[Mock] AeroSync Widget - Bank login successful, returning credentials')
      logger.warn('[Mock] linkBankAccount API called with widget credentials')
      logger.warn('[Mock] createNewMethod API called')

      const newAccount: BankAccount = createMockLinkedBankAccount(selectedBank)
      setIsLoading(false)
      setStep('success')
      scheduleFlowTimeout(() => {
        onSuccess(newAccount)
        setStep('phone')
        setPhone('')
        setOtp('')
        setSelectedBank(null)
      }, 1500)
    }, 2000)
  }

  const handleClose = () => {
    clearFlowTimers()
    onClose()
    clearCloseTimer()
    scheduleCloseTimeout(() => {
      setStep('phone')
      setPhone('')
      setOtp('')
      setSelectedBank(null)
      setIsLoading(false)
    }, 300)
  }

  return (
    <div data-testid='add-bank-account-dialog-close' className='creator-otp-dialog' onClick={handleClose}>
      <div
        data-testid='add-bank-account-dialog-stop-propagation'
        className='creator-add-bank-dialog__content'
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        {step === 'phone' && (
          <>
            <h3 className='creator-otp-dialog__title'>Link Bank Account</h3>
            <p className='creator-otp-dialog__description'>
              Enter your phone number to verify your identity via AeroPay.
            </p>
            <MotionEl.input
              type='tel'
              className='creator-add-bank-dialog__input'
              placeholder='(555) 555-5555'
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ''))
              }}
              disabled={isLoading}
            />
            <div className='creator-otp-dialog__actions'>
              <Button
                data-testid='add-bank-account-dialog-close-2'
                variant='outline'
                size='sm'
                onClick={handleClose}
                fullWidth
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                data-testid='add-bank-account-dialog-phone-submit'
                variant='action'
                size='sm'
                onClick={handlePhoneSubmit}
                fullWidth
                disabled={phone.length < 10 || isLoading}
              >
                {isLoading ? 'Sending...' : 'Continue'}
              </Button>
            </div>
          </>
        )}

        {step === 'otp' && (
          <>
            <h3 className='creator-otp-dialog__title'>Verify Phone</h3>
            <p className='creator-otp-dialog__description'>Enter the 6-digit code sent to ***-***-{phone.slice(-4)}</p>
            <MotionEl.input
              type='text'
              className='creator-otp-dialog__input'
              placeholder='000000'
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''))
              }}
              disabled={isLoading}
            />
            <div className='creator-otp-dialog__actions'>
              <Button
                data-testid='add-bank-account-dialog-step'
                variant='outline'
                size='sm'
                onClick={() => {
                  setStep('phone')
                }}
                fullWidth
                disabled={isLoading}
              >
                Back
              </Button>
              <Button
                data-testid='add-bank-account-dialog-otp-submit'
                variant='action'
                size='sm'
                onClick={handleOtpSubmit}
                fullWidth
                disabled={otp.length !== 6 || isLoading}
              >
                {isLoading ? 'Verifying...' : 'Verify'}
              </Button>
            </div>
          </>
        )}

        {step === 'widget' && (
          <>
            <div className='creator-add-bank-dialog__widget-header'>
              <img src='/assets/images/icons/bank.svg' alt='' className='creator-add-bank-dialog__widget-logo' />
              <span>AeroSync</span>
            </div>
            <h3 className='creator-otp-dialog__title'>Select Your Bank</h3>
            <p className='creator-otp-dialog__description'>Choose your bank to securely link your account.</p>
            <div className='creator-add-bank-dialog__banks'>
              {MOCK_BANKS.map((bank) => (
                <MotionEl.button
                  data-testid='add-bank-account-dialog-bank-select'
                  key={bank.id}
                  type='button'
                  className='creator-add-bank-dialog__bank-item'
                  onClick={() => {
                    handleBankSelect(bank)
                  }}
                >
                  <img
                    src='/assets/images/icons/bank.svg'
                    alt={bank.name}
                    className='creator-add-bank-dialog__bank-logo'
                  />
                  <span>{bank.name}</span>
                </MotionEl.button>
              ))}
            </div>
          </>
        )}

        {step === 'bankLogin' && selectedBank && (
          <>
            <div className='creator-add-bank-dialog__widget-header'>
              <img src='/assets/images/icons/bank.svg' alt='' className='creator-add-bank-dialog__widget-logo' />
              <span>AeroSync</span>
            </div>
            <h3 className='creator-otp-dialog__title'>Log in to {selectedBank.name}</h3>
            <p className='creator-otp-dialog__description'>
              Enter your {selectedBank.name} online banking credentials.
            </p>
            <MotionEl.input
              type='text'
              className='creator-add-bank-dialog__input'
              placeholder='Username'
              disabled={isLoading}
            />
            <MotionEl.input
              type='password'
              className='creator-add-bank-dialog__input'
              placeholder='Password'
              disabled={isLoading}
            />
            <p className='creator-add-bank-dialog__secure-note'>
              Your credentials are securely transmitted directly to {selectedBank.name}.
            </p>
            <div className='creator-otp-dialog__actions'>
              <Button
                data-testid='add-bank-account-dialog-step-2'
                variant='outline'
                size='sm'
                onClick={() => {
                  setStep('widget')
                }}
                fullWidth
                disabled={isLoading}
              >
                Back
              </Button>
              <Button
                data-testid='add-bank-account-dialog-bank-login'
                variant='action'
                size='sm'
                onClick={handleBankLogin}
                fullWidth
                disabled={isLoading}
              >
                {isLoading ? 'Connecting...' : 'Log In'}
              </Button>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className='creator-add-bank-dialog__success'>
            <span className='creator-add-bank-dialog__success-icon'>&#10003;</span>
            <h3 className='creator-otp-dialog__title'>Account Linked!</h3>
            <p className='creator-otp-dialog__description'>Your bank account has been successfully linked.</p>
          </div>
        )}
      </div>
    </div>
  )
}
