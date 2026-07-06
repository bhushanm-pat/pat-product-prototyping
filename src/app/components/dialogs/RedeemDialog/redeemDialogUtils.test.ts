import { describe, expect, it } from 'vitest'

import type { BankAccount } from '@/app/types/bankAccount'

import {
  formatDefaultRedeemAmount,
  getRedeemBalanceBreakdown,
  parseRedeemAmount,
  resolveCashPrizeRedeemFlow,
  resolveGiftCardsRedeemFlow,
  resolveRedeemBackTransition,
  resolveSelectedRedemptionAccount,
} from './redeemDialogUtils'

const bankAccounts: BankAccount[] = [
  {
    accountId: 'bank-001',
    bankName: 'Chase',
    accountNumber: '****7890',
  },
  {
    accountId: 'bank-002',
    bankName: 'Wells Fargo',
    accountNumber: '****4321',
  },
]

describe('redeemDialogUtils flow model', () => {
  it('derives the mock redeemable balance and default amount from SC balance', () => {
    const balances = getRedeemBalanceBreakdown(1_000)

    expect(balances).toEqual({
      unplayedBalance: 890,
      redeemableBalance: 110,
    })
    expect(formatDefaultRedeemAmount(balances.redeemableBalance)).toBe('110.00')
  })

  it('parses redemption amount text with the legacy invalid fallback', () => {
    expect(parseRedeemAmount('42.50')).toBe(42.5)
    expect(parseRedeemAmount('')).toBe(0)
    expect(parseRedeemAmount('not a number')).toBe(0)
  })

  it('resolves the selected bank account before falling back to the stored redemption account', () => {
    expect(
      resolveSelectedRedemptionAccount({
        selectedAccountId: 'bank-002',
        redemptionAccountId: 'bank-001',
        bankAccounts,
      }),
    ).toEqual(bankAccounts[1])

    expect(
      resolveSelectedRedemptionAccount({
        selectedAccountId: null,
        redemptionAccountId: 'bank-001',
        bankAccounts,
      }),
    ).toEqual(bankAccounts[0])
  })

  it('resolves redeem option clicks using minimum balance and caller account policy', () => {
    expect(resolveGiftCardsRedeemFlow(9.99)).toBeNull()
    expect(resolveGiftCardsRedeemFlow(10)).toBe('giftCards')

    expect(
      resolveCashPrizeRedeemFlow({
        redeemableBalance: 74.99,
        bankAccountCount: 1,
        missingBankAccountFlow: 'linkBank',
      }),
    ).toBeNull()
    expect(
      resolveCashPrizeRedeemFlow({
        redeemableBalance: 75,
        bankAccountCount: 1,
        missingBankAccountFlow: 'linkBank',
      }),
    ).toBe('selectBank')
    expect(
      resolveCashPrizeRedeemFlow({
        redeemableBalance: 75,
        bankAccountCount: 0,
        missingBankAccountFlow: 'linkBank',
      }),
    ).toBe('linkBank')
    expect(
      resolveCashPrizeRedeemFlow({
        redeemableBalance: 75,
        bankAccountCount: 0,
        missingBankAccountFlow: 'selectBank',
      }),
    ).toBe('selectBank')
  })

  it('resolves back transitions while leaving exit effects to the caller', () => {
    expect(
      resolveRedeemBackTransition({
        flow: 'main',
        bankAccountCount: 0,
        linkBankBackPolicy: 'main',
      }),
    ).toEqual({ kind: 'exit' })
    expect(
      resolveRedeemBackTransition({
        flow: 'success',
        bankAccountCount: 0,
        linkBankBackPolicy: 'main',
      }),
    ).toEqual({ kind: 'exit' })
    expect(
      resolveRedeemBackTransition({
        flow: 'confirm',
        bankAccountCount: 1,
        linkBankBackPolicy: 'main',
      }),
    ).toEqual({ kind: 'flow', flow: 'selectBank' })
    expect(
      resolveRedeemBackTransition({
        flow: 'linkBank',
        bankAccountCount: 1,
        linkBankBackPolicy: 'selectBankWhenAccountsExist',
      }),
    ).toEqual({ kind: 'flow', flow: 'selectBank' })
    expect(
      resolveRedeemBackTransition({
        flow: 'linkBank',
        bankAccountCount: 0,
        linkBankBackPolicy: 'selectBankWhenAccountsExist',
      }),
    ).toEqual({ kind: 'flow', flow: 'main' })
    expect(
      resolveRedeemBackTransition({
        flow: 'linkBank',
        bankAccountCount: 1,
        linkBankBackPolicy: 'main',
      }),
    ).toEqual({ kind: 'flow', flow: 'main' })
  })
})
