import { describe, expect, it } from 'vitest'

import { createAchBankAccount, getAchBankNameFromRouting, maskAchHolderName } from '@/app/utils/banking/achBankAccount'

describe('achBankAccount', () => {
  it('resolves known routing prefixes and falls back for unknown banks', () => {
    expect(getAchBankNameFromRouting('021000021')).toBe('Chase')
    expect(getAchBankNameFromRouting('091000022')).toBe('US Bank')
    expect(getAchBankNameFromRouting('999000000')).toBe('Bank Account')
  })

  it('masks holder names consistently for ACH mocks', () => {
    expect(maskAchHolderName('Jane Doe')).toBe('J*** D**')
    expect(maskAchHolderName('Q Public')).toBe('Q P****')
  })

  it('creates deterministic bank account payloads with injected time', () => {
    expect(
      createAchBankAccount({
        accountIdPrefix: 'bank-ach-redeem',
        accountNumber: '1234567890',
        accountType: 'Checking',
        holderName: 'Jane Doe',
        now: () => 12345,
        routingNumber: '021000021',
      }),
    ).toEqual({
      accountId: 'bank-ach-redeem-12345',
      bankName: 'Chase',
      accountNumber: '****7890',
      holderName: 'J*** D**',
      accountType: 'Checking',
      isDefaultPayout: false,
      selected: false,
    })
  })
})
