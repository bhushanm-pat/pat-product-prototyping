import type { BankAccount } from '@/app/types/bankAccount'

const BANK_NAMES_BY_ROUTING_PREFIX: Record<string, string> = {
  '021': 'Chase',
  '026': 'Bank of America',
  '031': 'Wells Fargo',
  '044': 'PNC Bank',
  '071': 'Citibank',
  '091': 'US Bank',
}

interface CreateAchBankAccountArgs {
  accountIdPrefix: string
  accountNumber: string
  accountType: BankAccount['accountType']
  holderName: string
  now?: () => number
  routingNumber: string
}

/** Resolves the mock bank label from the ACH routing number prefix. */
export function getAchBankNameFromRouting(routingNumber: string): string {
  const prefix = routingNumber.slice(0, 3)
  return BANK_NAMES_BY_ROUTING_PREFIX[prefix] ?? 'Bank Account'
}

/** Masks an account holder name while keeping initials readable in mock UIs. */
export function maskAchHolderName(name: string): string {
  return name
    .split(' ')
    .map((part) => {
      if (part.length <= 1) return part
      return (part[0] ?? '') + '*'.repeat(Math.min(part.length - 1, 4))
    })
    .join(' ')
}

/** Builds the shared mock bank-account payload emitted by manual ACH flows. */
export function createAchBankAccount({
  accountIdPrefix,
  accountNumber,
  accountType,
  holderName,
  now = Date.now,
  routingNumber,
}: CreateAchBankAccountArgs): BankAccount {
  return {
    accountId: `${accountIdPrefix}-${String(now())}`,
    bankName: getAchBankNameFromRouting(routingNumber),
    accountNumber: `****${accountNumber.slice(-4)}`,
    holderName: maskAchHolderName(holderName),
    accountType,
    isDefaultPayout: false,
    selected: false,
  }
}
