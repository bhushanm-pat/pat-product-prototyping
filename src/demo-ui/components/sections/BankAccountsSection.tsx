/**
 * BankAccountsSection Component
 *
 * Controls for managing mock bank accounts in the demo UI.
 * Allows users to reset bank accounts to their initial state,
 * clearing any user-added accounts and restoring defaults.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useBankAccountStore, INITIAL_BANK_ACCOUNTS } from '@/app/stores/core/useBankAccountStore'
import type { BankAccount } from '@/app/types/bankAccount'
import { logger } from '@/shared/logger'
import { Button } from '../ui/Button'
import { StatusRow } from '../ui/feedback/StatusTable'
import { Section } from './Section'

const INITIAL_DEFAULT_ACCOUNT_ID = INITIAL_BANK_ACCOUNTS[0]?.accountId ?? null

function formatDefaultAccount(account: { bankName: string } | undefined, accountId: string | null): React.ReactNode {
  if (account) return account.bankName
  if (!accountId) return 'None'

  return <span className='text-text-warning'>Missing {accountId}</span>
}

/**
 * Renders the Bank Accounts Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BankAccountsSection: React.FC = () => {
  const { bankAccounts, creatorPayoutAccountId, redemptionAccountId, resetBankAccounts } = useBankAccountStore(
    useShallow((state) => ({
      bankAccounts: state.bankAccounts,
      creatorPayoutAccountId: state.creatorPayoutAccountId,
      redemptionAccountId: state.redemptionAccountId,
      resetBankAccounts: state.resetBankAccounts,
    })),
  )

  // Check if state differs from initial
  const isModified =
    bankAccounts.length !== INITIAL_BANK_ACCOUNTS.length ||
    bankAccounts.some((account, idx) => !bankAccountMatches(account, INITIAL_BANK_ACCOUNTS[idx])) ||
    creatorPayoutAccountId !== INITIAL_DEFAULT_ACCOUNT_ID ||
    redemptionAccountId !== INITIAL_DEFAULT_ACCOUNT_ID

  const creatorPayoutAccount = bankAccounts.find((account) => account.accountId === creatorPayoutAccountId)
  const redemptionAccount = bankAccounts.find((account) => account.accountId === redemptionAccountId)

  const handleReset = () => {
    resetBankAccounts()
    logger.warn('[Demo] Bank accounts reset to initial state')
  }

  return (
    <Section title='Bank Accounts' defaultOpen={false} data-testid='bank-accounts-section'>
      <div className='space-y-4'>
        {/* Current state summary */}
        <div aria-label='Bank accounts status' className='space-y-1 text-text-secondary' role='status'>
          <StatusRow label='Linked accounts' value={bankAccounts.length} />
          <StatusRow
            label='Default payout'
            value={formatDefaultAccount(creatorPayoutAccount, creatorPayoutAccountId)}
          />
          <StatusRow label='Default redemption' value={formatDefaultAccount(redemptionAccount, redemptionAccountId)} />
          {isModified && <p className='mt-2 text-text-warning'>State modified from initial</p>}
        </div>

        {/* Bank account list */}
        <div aria-label='Linked bank accounts' className='space-y-1' role='group'>
          {bankAccounts.map((account) => (
            <div
              key={account.accountId}
              className='flex items-center justify-between text-xs py-1.5 px-2 bg-[var(--bg-hover)] rounded'
            >
              <span className='text-[var(--text-primary)]'>
                {account.bankName} {account.accountNumber}
              </span>
              <span className='flex items-center gap-1'>
                {account.accountId === creatorPayoutAccountId && (
                  <span
                    className='text-[10px] text-[var(--theme-accent)] font-medium'
                    data-testid={`bank-account-${account.accountId}-payout-badge`}
                  >
                    PAYOUT
                  </span>
                )}
                {account.accountId === redemptionAccountId && (
                  <span
                    className='text-[10px] text-[var(--theme-accent)] font-medium'
                    data-testid={`bank-account-${account.accountId}-redemption-badge`}
                  >
                    REDEEM
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>

        {/* Reset button */}
        <Button
          data-testid='bank-accounts-section-reset'
          onClick={handleReset}
          variant='secondary'
          className='w-full'
          disabled={!isModified}
        >
          Reset Bank Accounts
        </Button>

        <p className='text-[10px] text-[var(--text-tertiary)] leading-relaxed'>
          Resets all bank accounts to their initial mock state. Removes user-added accounts and restores default payout
          settings.
        </p>
      </div>
    </Section>
  )
}

function bankAccountMatches(account: BankAccount, initialAccount: BankAccount | undefined): boolean {
  if (initialAccount === undefined) return false

  return (
    account.accountId === initialAccount.accountId &&
    account.bankName === initialAccount.bankName &&
    account.accountNumber === initialAccount.accountNumber &&
    account.holderName === initialAccount.holderName &&
    account.accountType === initialAccount.accountType &&
    account.isDefaultPayout === initialAccount.isDefaultPayout &&
    account.selected === initialAccount.selected
  )
}
