/**
 * Bank Account Store
 *
 * Shared state for bank accounts used in both:
 * - Creator earnings payout (PaymentSection)
 * - SC redemption flow (RedeemDialog)
 *
 * In production, bank accounts are managed server-side and fetched via:
 * - getPaymentServiceBankDetails API
 * - linkBankAccount API
 *
 * This mock store simulates that shared state locally with full persistence
 * across features. Changes in PaymentSection are reflected in RedeemDialog
 * and vice versa.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { BankAccount, CreatorPaymentSettings } from '@/app/types/bankAccount'

interface BankAccountState {
  /** All linked bank accounts */
  bankAccounts: BankAccount[]
  /** Default account for creator payouts */
  creatorPayoutAccountId: string | null
  /** Default account for SC redemptions */
  redemptionAccountId: string | null
  /** Add a new bank account */
  addBankAccount: (account: BankAccount) => void
  /** Remove a bank account */
  removeBankAccount: (accountId: string) => void
  /** Set default creator payout account */
  setCreatorPayoutAccount: (accountId: string) => void
  /** Set default redemption account */
  setRedemptionAccount: (accountId: string) => void
  /** Get creator payout account */
  getCreatorPayoutAccount: () => BankAccount | null
  /** Get redemption account */
  getRedemptionAccount: () => BankAccount | null
  /** Get CreatorPaymentSettings for PaymentSection component */
  getCreatorPaymentSettings: () => CreatorPaymentSettings
  /** Reset bank accounts to initial mock state */
  resetBankAccounts: () => void
}

/** Initial mock bank accounts - exported for reset functionality */
export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    accountId: 'bank-001',
    bankName: 'Chase',
    accountNumber: '****7890',
    holderName: 'J**** D****',
    accountType: 'Checking',
    isDefaultPayout: true,
    selected: false,
  },
  {
    accountId: 'bank-002',
    bankName: 'Wells Fargo',
    accountNumber: '****4521',
    holderName: 'J**** D****',
    accountType: 'Savings',
    isDefaultPayout: false,
    selected: false,
  },
  {
    accountId: 'bank-003',
    bankName: 'Bank of America',
    accountNumber: '****1234',
    holderName: 'J**** D****',
    accountType: 'Checking',
    isDefaultPayout: false,
    selected: false,
  },
]

/** Initial default account ID */
const INITIAL_DEFAULT_ACCOUNT_ID = 'bank-001'

/**
 * Provides the use Bank Account Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useBankAccountStore = create<BankAccountState>((set, get) => ({
  bankAccounts: [...INITIAL_BANK_ACCOUNTS],
  creatorPayoutAccountId: INITIAL_DEFAULT_ACCOUNT_ID, // Chase is default for creator payouts
  redemptionAccountId: INITIAL_DEFAULT_ACCOUNT_ID, // Same account can be used for redemptions

  addBankAccount: (account) => {
    set((state) => ({
      bankAccounts: [...state.bankAccounts, account],
    }))
  },

  removeBankAccount: (accountId) => {
    set((state) => ({
      bankAccounts: state.bankAccounts.filter((a) => a.accountId !== accountId),
      // Clear defaults if removed
      creatorPayoutAccountId: state.creatorPayoutAccountId === accountId ? null : state.creatorPayoutAccountId,
      redemptionAccountId: state.redemptionAccountId === accountId ? null : state.redemptionAccountId,
    }))
  },

  setCreatorPayoutAccount: (accountId) => {
    const { bankAccounts } = get()
    // Only set if account exists
    if (!bankAccounts.some((a) => a.accountId === accountId)) return
    set({ creatorPayoutAccountId: accountId })
  },

  setRedemptionAccount: (accountId) => {
    const { bankAccounts } = get()
    // Only set if account exists
    if (!bankAccounts.some((a) => a.accountId === accountId)) return
    set({ redemptionAccountId: accountId })
  },

  getCreatorPayoutAccount: () => {
    const { bankAccounts, creatorPayoutAccountId } = get()
    return bankAccounts.find((a) => a.accountId === creatorPayoutAccountId) ?? null
  },

  getRedemptionAccount: () => {
    const { bankAccounts, redemptionAccountId } = get()
    return bankAccounts.find((a) => a.accountId === redemptionAccountId) ?? null
  },

  getCreatorPaymentSettings: () => {
    const { bankAccounts, creatorPayoutAccountId } = get()
    return {
      bankAccounts,
      defaultPayoutAccountId: creatorPayoutAccountId,
      hasDeal: true, // Mock: always has deal for demo
    }
  },

  resetBankAccounts: () => {
    set({
      bankAccounts: [...INITIAL_BANK_ACCOUNTS],
      creatorPayoutAccountId: INITIAL_DEFAULT_ACCOUNT_ID,
      redemptionAccountId: INITIAL_DEFAULT_ACCOUNT_ID,
    })
  },
}))

/**
 * Hook: Get bank account data.
 *
 * Returns shared bank account state with shallow comparison.
 * Re-renders only when linked accounts or selected account IDs change.
 *
 * @example
 * ```tsx
 * const { bankAccounts, redemptionAccountId } = useBankAccountData()
 * ```
 */
export function useBankAccountData() {
  return useBankAccountStore(
    useShallow((state) => ({
      bankAccounts: state.bankAccounts,
      creatorPayoutAccountId: state.creatorPayoutAccountId,
      redemptionAccountId: state.redemptionAccountId,
    })),
  )
}

/**
 * Hook: Get bank account actions.
 *
 * Returns all bank account action functions.
 * Never triggers re-renders since actions are stable.
 *
 * @example
 * ```tsx
 * const { addBankAccount, setRedemptionAccount } = useBankAccountActions()
 * ```
 */
export function useBankAccountActions() {
  return useBankAccountStore(
    useShallow((state) => ({
      addBankAccount: state.addBankAccount,
      removeBankAccount: state.removeBankAccount,
      setCreatorPayoutAccount: state.setCreatorPayoutAccount,
      setRedemptionAccount: state.setRedemptionAccount,
      resetBankAccounts: state.resetBankAccounts,
    })),
  )
}
