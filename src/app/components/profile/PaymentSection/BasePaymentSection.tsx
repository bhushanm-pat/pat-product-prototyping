/**
 * BasePaymentSection
 *
 * Shared implementation behind the creator payment/bank-account management surfaces.
 * Holds the full OTP / bank-details / add / switch dialog state machine, handlers, and
 * render skeleton. The concrete sections (PaymentSection, StandardACHPaymentSection) are
 * thin wrappers that supply a small config object describing their differences.
 *
 * This is an internal component: it is not exported from the PaymentSection barrel and
 * must not be referenced directly by the variant/feature registries, which keep their
 * existing public component names.
 */

import { useState, type ComponentType, type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { logger } from '@/shared/logger'
import { Button } from '@/app/components/ui'
import { BankAccountCard } from '@/app/components/profile/BankAccountCard'
import { useBankAccountActions, useBankAccountData } from '@/app/stores/core/useBankAccountStore'
import type { BankAccount } from '@/app/types/bankAccount'
import '@/app/styles/creator/creator-profile.css'
import { m as MotionEl } from 'motion/react'
import { OTPDialog } from './OTPDialog'
import { BankDetailsDialog } from './BankDetailsDialog'
import { SwitchBankDialog } from './SwitchBankDialog'

/** Props for the add-bank dialog supplied by a concrete payment section. */
export interface BasePaymentAddDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (account: BankAccount) => void
}

/** Differences between concrete payment sections, supplied to BasePaymentSection. */
export interface PaymentSectionConfig {
  /** data-testid prefix for the add-bank-account controls. */
  testIdPrefix: string
  /** Subtitle copy shown under the "Payment" header. */
  subtitle: string
  /** Optional method badge label rendered above the header. */
  methodBadge?: string
  /** Optional methodLabel forwarded to BankDetailsDialog. */
  bankDetailsMethodLabel?: string
  /** Add-bank-account dialog component for this section. */
  AddDialog: ComponentType<BasePaymentAddDialogProps>
  /** Logger message emitted when the add flow opens. */
  addLogMessage: string
  /** Logger message prefix emitted when a new account is added. */
  addSuccessLogPrefix: string
}

/** Shared external props common to every concrete payment section. */
export interface BasePaymentSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Callback when set default is triggered */
  onSetDefault?: (account: BankAccount) => void
  /** Callback when view details is triggered */
  onViewDetails?: (account: BankAccount) => void
  /** Callback when add bank account is triggered */
  onAddBankAccount?: () => void
  /** Callback when change default is triggered */
  onChangeDefault?: () => void
  /** Hide the title/subtitle header (when wrapped in Accordion) */
  hideHeader?: boolean
}

/**
 * Renders the shared creator bank-account management UI and dialog flow.
 *
 * @param props - Shared section props plus a `config` describing section-specific differences.
 * @returns JSX for the mock mobile casino payment section.
 */
export const BasePaymentSection = ({
  ref,
  config,
  onSetDefault,
  onViewDetails,
  onAddBankAccount,
  onChangeDefault,
  hideHeader = false,
  className,
  ...props
}: BasePaymentSectionProps & {
  ref?: React.RefObject<HTMLDivElement | null>
  config: PaymentSectionConfig
}) => {
  const { testIdPrefix, subtitle, methodBadge, bankDetailsMethodLabel, AddDialog, addLogMessage, addSuccessLogPrefix } =
    config

  const { bankAccounts, creatorPayoutAccountId } = useBankAccountData()
  const { addBankAccount, setCreatorPayoutAccount } = useBankAccountActions()

  const [otpDialog, setOtpDialog] = useState<{
    isOpen: boolean
    action: 'setDefault' | 'viewDetails' | 'changeDefault' | null
    account: BankAccount | null
  }>({ isOpen: false, action: null, account: null })

  const [bankDetailsDialog, setBankDetailsDialog] = useState<{
    isOpen: boolean
    account: BankAccount | null
  }>({ isOpen: false, account: null })

  const [addBankDialog, setAddBankDialog] = useState(false)
  const [switchBankDialog, setSwitchBankDialog] = useState(false)

  const defaultAccount = bankAccounts.find((a) => a.accountId === creatorPayoutAccountId) ?? null
  const otherAccounts = bankAccounts.filter((a) => a.accountId !== creatorPayoutAccountId)
  const hasAccounts = bankAccounts.length > 0
  const hasDefault = defaultAccount !== null

  const handleSetDefault = (account: BankAccount) => {
    setOtpDialog({ isOpen: true, action: 'setDefault', account })
  }

  const handleViewDetails = (account: BankAccount) => {
    setOtpDialog({ isOpen: true, action: 'viewDetails', account })
  }

  const handleChangeDefault = () => {
    setOtpDialog({ isOpen: true, action: 'changeDefault', account: null })
  }

  const handleOtpVerify = (code: string) => {
    logger.warn(`[Mock] OTP verified with code: ${code}`)

    if (otpDialog.action === 'setDefault' && otpDialog.account) {
      logger.warn(`[Mock] Setting ${otpDialog.account.bankName} as default payout account`)
      setCreatorPayoutAccount(otpDialog.account.accountId)
      onSetDefault?.(otpDialog.account)
    } else if (otpDialog.action === 'viewDetails' && otpDialog.account) {
      logger.warn(`[Mock] Viewing details for ${otpDialog.account.bankName}`)
      setBankDetailsDialog({ isOpen: true, account: otpDialog.account })
      onViewDetails?.(otpDialog.account)
    } else if (otpDialog.action === 'changeDefault') {
      logger.warn('[Mock] Opening switch bank dialog')
      setSwitchBankDialog(true)
      onChangeDefault?.()
    }

    setOtpDialog({ isOpen: false, action: null, account: null })
  }

  const handleSwitchBank = (account: BankAccount) => {
    logger.warn(`[Mock] Switched default payout to ${account.bankName}`)
    setCreatorPayoutAccount(account.accountId)
    onSetDefault?.(account)
  }

  const handleAddBankAccount = () => {
    logger.warn(addLogMessage)
    setAddBankDialog(true)
    onAddBankAccount?.()
  }

  const handleAddBankSuccess = (newAccount: BankAccount) => {
    logger.warn(addSuccessLogPrefix, newAccount)
    addBankAccount(newAccount)
    setAddBankDialog(false)
  }

  return (
    <>
      <div
        ref={ref}
        className={cn('creator-payment-section', hideHeader && 'creator-payment-section--no-header', className)}
        {...props}
      >
        {methodBadge && (
          <div className='creator-payment-section__method-badge'>
            <span className='creator-payment-section__method-badge-text'>{methodBadge}</span>
          </div>
        )}

        {!hideHeader && (
          <>
            <h3 className='creator-payment-section__title'>Payment</h3>
            <p className='creator-payment-section__subtitle'>{subtitle}</p>
          </>
        )}

        {!hasAccounts && (
          <div className='creator-payment-section__empty'>
            <p className='creator-payment-section__empty-text'>No bank account added</p>
            <Button
              data-testid={`${testIdPrefix}-add-bank-account`}
              variant='action'
              size='sm'
              onClick={handleAddBankAccount}
            >
              Add Bank Account
            </Button>
          </div>
        )}

        {hasAccounts && !hasDefault && (
          <>
            <div className='creator-payment-section__no-default'>No payout account selected</div>
            <div className='creator-bank-accounts-list'>
              {bankAccounts.map((account) => (
                <BankAccountCard
                  key={account.accountId}
                  account={account}
                  onSetDefault={() => {
                    handleSetDefault(account)
                  }}
                />
              ))}
            </div>
            <MotionEl.button
              data-testid={`${testIdPrefix}-add-bank-account-2`}
              type='button'
              className='creator-payment-section__add-link'
              onClick={handleAddBankAccount}
            >
              + Add Bank Account
            </MotionEl.button>
          </>
        )}

        {defaultAccount && (
          <>
            <BankAccountCard
              account={defaultAccount}
              isDefault
              showDefaultBadge
              onChange={handleChangeDefault}
              onViewDetails={() => {
                handleViewDetails(defaultAccount)
              }}
            />
            {otherAccounts.length > 0 && (
              <>
                <div className='creator-payment-section__divider' />
                <p className='creator-payment-section__subtitle'>Other linked accounts</p>
                <div className='creator-bank-accounts-list'>
                  {otherAccounts.map((account) => (
                    <BankAccountCard
                      key={account.accountId}
                      account={account}
                      onSetDefault={() => {
                        handleSetDefault(account)
                      }}
                    />
                  ))}
                </div>
              </>
            )}
            <MotionEl.button
              data-testid={`${testIdPrefix}-add-bank-account-3`}
              type='button'
              className='creator-payment-section__add-link'
              onClick={handleAddBankAccount}
            >
              + Add Bank Account
            </MotionEl.button>
          </>
        )}
      </div>

      <OTPDialog
        isOpen={otpDialog.isOpen}
        onClose={() => {
          setOtpDialog({ isOpen: false, action: null, account: null })
        }}
        onVerify={handleOtpVerify}
        title='Verify Your Identity'
        description="We've sent a verification code to your phone. Enter it below to continue."
      />

      <BankDetailsDialog
        isOpen={bankDetailsDialog.isOpen}
        onClose={() => {
          setBankDetailsDialog({ isOpen: false, account: null })
        }}
        account={bankDetailsDialog.account}
        methodLabel={bankDetailsMethodLabel}
      />

      <AddDialog
        isOpen={addBankDialog}
        onClose={() => {
          setAddBankDialog(false)
        }}
        onSuccess={handleAddBankSuccess}
      />

      <SwitchBankDialog
        isOpen={switchBankDialog}
        onClose={() => {
          setSwitchBankDialog(false)
        }}
        accounts={bankAccounts}
        currentDefault={defaultAccount}
        onSelectAccount={handleSwitchBank}
      />
    </>
  )
}

BasePaymentSection.displayName = 'BasePaymentSection'
