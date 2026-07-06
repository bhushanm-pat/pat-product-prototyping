import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { readRowString } from '@/backoffice/retool/components/account/gaming-features/loyalty/loyaltyRowNormalization'
import { readNullableNumber, readOneOf } from '@/backoffice/retool/shared/retool'

const LOYALTY_STATUSES = ['active', 'inactive', 'silent'] as const
const LOYALTY_XP_TYPES = ['ADD', 'REMOVE'] as const

/** User status values shown by prod AccountFeatures loyalty forms. */
export type LoyaltyStatus = (typeof LOYALTY_STATUSES)[number]

/** XP adjustment direction emitted by prod AccountFeatures loyalty forms. */
export type LoyaltyXpType = (typeof LOYALTY_XP_TYPES)[number]

export const LOYALTY_STATUS_OPTIONS: readonly { value: LoyaltyStatus; label: string }[] = [
  { value: 'active', label: 'active' },
  { value: 'inactive', label: 'inactive' },
  { value: 'silent', label: 'silent' },
]

/** Project loyalty rows onto prod table keys while accepting legacy camelCase bindings. */
export function normalizeLoyaltyRow(row: FeatureRow): FeatureRow {
  return {
    ...row,
    loyalty_system_id: row.loyalty_system_id ?? row.loyaltySystemId,
    loyalty_system_name: row.loyalty_system_name ?? row.loyaltySystemName,
    current_state: row.current_state ?? row.currentState,
    assigned_at: row.assigned_at ?? row.assignedAt,
    current_level: row.current_level ?? row.currentLevel,
    xp_variant_name: row.xp_variant_name ?? row.variantName,
    current_xp: row.current_xp ?? row.currentXp,
    lifetime_xp_earned: row.lifetime_xp_earned ?? row.lifetimeXpEarned,
    highest_level: row.highest_level ?? row.highestReachedLevel,
  }
}

/** Fall back to active for malformed loyalty statuses from Retool state. */
export function coerceLoyaltyStatus(value: string): LoyaltyStatus {
  return readOneOf(value, LOYALTY_STATUSES, 'active')
}

/** Fall back to ADD for malformed XP adjustment types from form state. */
export function coerceLoyaltyXpType(value: string): LoyaltyXpType {
  return readOneOf(value, LOYALTY_XP_TYPES, 'ADD')
}

/** Read action identity fields from prod or legacy assigned loyalty rows. */
export function readLoyaltyRowActionCodes(row: FeatureRow): {
  accountLoyaltySystemCode: string
  loyaltySystemCode: string
} {
  return {
    accountLoyaltySystemCode: readRowString(row, ['accountLoyaltySystemCode', 'acc_loyalty_system_code']),
    loyaltySystemCode: readRowString(row, ['loyaltySystemCode', 'loyalty_system_code']),
  }
}

/** Read the assigned loyalty status from prod or legacy row fields. */
export function readLoyaltyRowStatus(row: FeatureRow): LoyaltyStatus {
  return coerceLoyaltyStatus(readRowString(row, ['currentState', 'current_state']).toLowerCase())
}

/** Build the prod setLoyaltyStatus payload for one assigned loyalty row. */
export function buildLoyaltyStatusPayload({
  accountId,
  row,
  status,
}: {
  accountId: number
  row: FeatureRow
  status: LoyaltyStatus
}): Record<string, unknown> {
  const { accountLoyaltySystemCode, loyaltySystemCode } = readLoyaltyRowActionCodes(row)
  return {
    status: status.toUpperCase(),
    accountLoyaltySystemCode,
    accountId,
    loyaltySystemCode,
  }
}

/** Build the prod updateLoyaltyGrace payload, or null when the date is unusable. */
export function buildLoyaltyGracePayload({
  accountId,
  row,
  graceDate,
}: {
  accountId: number
  row: FeatureRow
  graceDate: string
}): Record<string, unknown> | null {
  if (graceDate.trim().length === 0) return null
  const nextExpiration = new Date(graceDate)
  if (!Number.isFinite(nextExpiration.getTime())) return null
  const { accountLoyaltySystemCode } = readLoyaltyRowActionCodes(row)
  return {
    newExpirationDate: nextExpiration.toISOString(),
    accountLoyaltySystemCode,
    accountId,
  }
}

/** Validate XP amount input before enabling or submitting the Retool mutation. */
export function isPositiveLoyaltyXpAmount(value: string): boolean {
  const amount = readNullableNumber(value)
  return amount !== null && amount > 0
}

/** Build the prod setAccountXp payload from the account loyalty XP form. */
export function buildLoyaltyXpPayload({
  accountId,
  variantCode,
  amount,
  type,
  todayDate,
}: {
  accountId: number
  variantCode: string
  amount: string
  type: LoyaltyXpType
  todayDate: string
}): Record<string, unknown> | null {
  const code = variantCode.trim()
  const xpAmount = readNullableNumber(amount)
  if (code.length === 0 || xpAmount === null || xpAmount <= 0) return null
  return {
    accountId,
    variantCode: code,
    amount: xpAmount,
    type,
    date: type === 'ADD' ? todayDate : null,
  }
}

/** Current UTC date in the API's expected YYYY-MM-DD format. */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}
