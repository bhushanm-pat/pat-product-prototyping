import type { BankAccount } from '@/app/types/bankAccount'

export type RedeemFlow = 'main' | 'giftCards' | 'cashPrize' | 'linkBank' | 'selectBank' | 'confirm' | 'success'

export interface PendingRedemption {
  id: string
  amount: number
  status: string
}

export interface RedeemBalanceBreakdown {
  unplayedBalance: number
  redeemableBalance: number
}

export interface ResolveSelectedRedemptionAccountInput {
  selectedAccountId: string | null
  redemptionAccountId: string | null
  bankAccounts: readonly BankAccount[]
}

export type MissingBankAccountCashPrizeFlow = Extract<RedeemFlow, 'linkBank' | 'selectBank'>

export interface ResolveCashPrizeRedeemFlowInput {
  redeemableBalance: number
  bankAccountCount: number
  missingBankAccountFlow: MissingBankAccountCashPrizeFlow
}

export type LinkBankBackPolicy = 'main' | 'selectBankWhenAccountsExist'

export interface ResolveRedeemBackTransitionInput {
  flow: RedeemFlow
  bankAccountCount: number
  linkBankBackPolicy: LinkBankBackPolicy
}

export type RedeemBackTransition = { kind: 'flow'; flow: RedeemFlow } | { kind: 'exit' }

export const MIN_GIFT_CARDS = 10
export const MIN_CASH_PRIZE = 75
export const MOCK_USER_EMAIL = 'm******h@patrianna.c...'
export const MOCK_PENDING_REDEMPTIONS: PendingRedemption[] = []

const UNPLAYED_BALANCE_RATIO = 0.89

/** Derives the mock unplayed and redeemable SC balances from the wallet SC balance. */
export function getRedeemBalanceBreakdown(scBalance: number): RedeemBalanceBreakdown {
  const unplayedBalance = scBalance * UNPLAYED_BALANCE_RATIO

  return {
    unplayedBalance,
    redeemableBalance: scBalance - unplayedBalance,
  }
}

/** Parses user-entered redemption amount text with the legacy empty/invalid fallback. */
export function parseRedeemAmount(redeemAmount: string): number {
  return parseFloat(redeemAmount) || 0
}

/** Formats the default redemption amount used when an account is selected. */
export function formatDefaultRedeemAmount(redeemableBalance: number): string {
  return redeemableBalance.toFixed(2)
}

/** Resolves the selected redemption bank account, preferring the in-flow selection over the stored default. */
export function resolveSelectedRedemptionAccount({
  selectedAccountId,
  redemptionAccountId,
  bankAccounts,
}: ResolveSelectedRedemptionAccountInput): BankAccount | undefined {
  const effectiveAccountId = selectedAccountId ?? redemptionAccountId

  return bankAccounts.find((account) => account.accountId === effectiveAccountId)
}

/** Returns the next flow for a gift-card click, or null when the balance is below the minimum. */
export function resolveGiftCardsRedeemFlow(redeemableBalance: number): RedeemFlow | null {
  return redeemableBalance >= MIN_GIFT_CARDS ? 'giftCards' : null
}

/** Returns the next flow for a cash-prize click using the caller's no-bank-account policy. */
export function resolveCashPrizeRedeemFlow({
  redeemableBalance,
  bankAccountCount,
  missingBankAccountFlow,
}: ResolveCashPrizeRedeemFlowInput): RedeemFlow | null {
  if (redeemableBalance < MIN_CASH_PRIZE) {
    return null
  }

  return bankAccountCount > 0 ? 'selectBank' : missingBankAccountFlow
}

/** Resolves back navigation into either another redeem flow or the caller-owned exit action. */
export function resolveRedeemBackTransition({
  flow,
  bankAccountCount,
  linkBankBackPolicy,
}: ResolveRedeemBackTransitionInput): RedeemBackTransition {
  switch (flow) {
    case 'giftCards':
    case 'cashPrize':
    case 'selectBank':
      return { kind: 'flow', flow: 'main' }
    case 'linkBank':
      if (linkBankBackPolicy === 'selectBankWhenAccountsExist' && bankAccountCount > 0) {
        return { kind: 'flow', flow: 'selectBank' }
      }

      return { kind: 'flow', flow: 'main' }
    case 'confirm':
      return { kind: 'flow', flow: 'selectBank' }
    case 'success':
    case 'main':
      return { kind: 'exit' }
  }
}

/** Formats SC/cash values with two decimal places. */
export function formatCurrency(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Returns the mobile header title for the active redemption flow. */
export function getRedeemFlowTitle(flow: RedeemFlow): string {
  switch (flow) {
    case 'giftCards':
      return 'Gift Cards'
    case 'selectBank':
    case 'linkBank':
      return 'Bank Account'
    case 'confirm':
      return 'Confirm Redemption'
    case 'success':
      return 'Success'
    default:
      return 'Prize Redemption'
  }
}
