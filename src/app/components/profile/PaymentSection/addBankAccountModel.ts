import type { BankAccount } from '@/app/types/bankAccount'

export interface MockBank {
  id: string
  name: string
}

/** Mock banks shown in the AeroSync widget. */
export const MOCK_BANKS: readonly MockBank[] = [
  { id: 'chase', name: 'Chase' },
  { id: 'wells', name: 'Wells Fargo' },
  { id: 'bofa', name: 'Bank of America' },
  { id: 'citi', name: 'Citibank' },
  { id: 'usbank', name: 'US Bank' },
  { id: 'pnc', name: 'PNC Bank' },
]

const MOCK_BANK_ACCOUNT_SUFFIXES: Record<string, string> = {
  bofa: '6904',
  chase: '4821',
  citi: '7718',
  pnc: '2386',
  usbank: '5410',
  wells: '3059',
}

function createStableFourDigitSuffix(input: string): string {
  let hash = 0
  for (const char of input) hash = (hash * 31 + char.charCodeAt(0)) % 10000
  return String(hash).padStart(4, '0')
}

/** Returns the masked account number shown by the AeroSync mock for a bank. */
export function getMockBankAccountNumber(bankId: string): string {
  return `****${MOCK_BANK_ACCOUNT_SUFFIXES[bankId] ?? createStableFourDigitSuffix(bankId)}`
}

/** Builds the bank-account payload emitted after the mock AeroSync flow succeeds. */
export function createMockLinkedBankAccount(bank: MockBank, now: () => number = Date.now): BankAccount {
  return {
    accountId: `bank-${String(now())}`,
    bankName: bank.name,
    accountNumber: getMockBankAccountNumber(bank.id),
    holderName: 'J**** D****',
    accountType: 'Checking',
    isDefaultPayout: false,
    selected: false,
  }
}
