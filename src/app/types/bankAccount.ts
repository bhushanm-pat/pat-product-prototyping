/**
 * Bank Account Types
 *
 * Type definitions for bank accounts used in payment/redemption flows.
 *
 * PRODUCTION REFERENCE:
 * - frontend/payment-ui/libs/shared/conf/src/lib/types/api/payment/models/LinkBankAccountResponseBody.ts
 */

/**
 * Bank account linked via AeroPay or similar provider
 */
export interface BankAccount {
  /** Bank account ID in payment provider system */
  accountId: string
  /** Name of the bank (e.g., "Chase", "Wells Fargo") */
  bankName: string
  /** Account number (usually last 4-8 digits visible, rest masked) */
  accountNumber: string
  /** Account holder name */
  holderName?: string
  /** Account type (Checking, Savings) */
  accountType?: 'Checking' | 'Savings'
  /** Whether this account is the default for creator payouts */
  isDefaultPayout?: boolean
  /** Whether this account is currently selected */
  selected?: boolean
}

/**
 * Creator payment settings including default payout account
 */
export interface CreatorPaymentSettings {
  /** Creator's linked bank accounts */
  bankAccounts: BankAccount[]
  /** Account ID of the default payout account (null if not set) */
  defaultPayoutAccountId: string | null
  /** Whether the creator has a dealId > 0 (required to see payment section) */
  hasDeal: boolean
}
