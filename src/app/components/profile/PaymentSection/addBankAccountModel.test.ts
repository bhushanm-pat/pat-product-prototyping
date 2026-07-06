import { describe, expect, it } from 'vitest'
import {
  createMockLinkedBankAccount,
  getMockBankAccountNumber,
} from '@/app/components/profile/PaymentSection/addBankAccountModel'

describe('addBankAccountModel', () => {
  it('uses stable mock account suffixes for known and unknown banks', () => {
    expect(getMockBankAccountNumber('chase')).toBe('****4821')
    expect(getMockBankAccountNumber('regional-bank')).toBe(getMockBankAccountNumber('regional-bank'))
    expect(getMockBankAccountNumber('regional-bank')).toMatch(/^\*\*\*\*\d{4}$/)
  })

  it('creates a linked bank account payload without ambient randomness', () => {
    expect(createMockLinkedBankAccount({ id: 'wells', name: 'Wells Fargo' }, () => 12345)).toEqual({
      accountId: 'bank-12345',
      bankName: 'Wells Fargo',
      accountNumber: '****3059',
      holderName: 'J**** D****',
      accountType: 'Checking',
      isDefaultPayout: false,
      selected: false,
    })
  })
})
