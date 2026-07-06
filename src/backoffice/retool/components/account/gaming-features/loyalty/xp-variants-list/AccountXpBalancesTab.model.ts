import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { readRowString } from '@/backoffice/retool/components/account/gaming-features/loyalty/loyaltyRowNormalization'
import { readNullableBoolean, readNullableNumber } from '@/backoffice/retool/shared/retool'
import { startCase } from '@/backoffice/retool/shared/text'

export const XP_LOG_PAGE_SIZE = 10
export const XP_BALANCE_COLUMNS = ['id', 'display_name', 'code', 'current_xp', 'active'] as const
export const XP_LOG_COLUMN_KEYS = ['id', 'created_at', 'amount', 'multiplier', 'type', 'source', 'reference'] as const

/** Prod AccountFeatures XP modal action labels. */
export type XpAction = 'Add' | 'Deduct'

/** Selected XP balance row and action for the adjustment modal. */
export interface XpAdjustment {
  action: XpAction
  row: FeatureRow
}

export interface BuildXpAdjustmentPayloadArgs {
  accountId: number
  adjustment: XpAdjustment | null
  amount: string
  date: string
}

/** Build the prod setAccountXp payload, or null when modal input is invalid. */
export function buildXpAdjustmentPayload({
  accountId,
  adjustment,
  amount,
  date,
}: BuildXpAdjustmentPayloadArgs): Record<string, unknown> | null {
  if (adjustment === null) return null
  const isAdd = adjustment.action === 'Add'
  const parsedAmount = positiveAmount(amount)
  if (parsedAmount === null || !isXpDateValid(adjustment.action, date)) {
    return null
  }
  return {
    accountId,
    amount: parsedAmount,
    date: isAdd ? date.trim() : null,
    type: isAdd ? 'ADD' : 'REMOVE',
    variantCode: readRowString(adjustment.row, ['code', 'variantCode']),
  }
}

/** Validate XP amount input before enabling or submitting the Retool mutation. */
export function isPositiveFiniteAmount(value: string): boolean {
  return positiveAmount(value) !== null
}

/** Parse positive finite XP amounts from form input. */
function positiveAmount(value: string): number | null {
  const amount = readNullableNumber(value)
  return amount !== null && amount > 0 ? amount : null
}

/** Validate Add XP date input while allowing Deduct XP to clear date. */
export function isXpDateValid(action: XpAction, value: string): boolean {
  return action !== 'Add' || value.trim().length > 0
}

/** Return XP logs that belong to the selected variant row. */
export function logsForVariant(rows: readonly FeatureRow[], variant: FeatureRow | null): readonly FeatureRow[] {
  if (variant === null) return []
  const id = readRowString(variant, ['id', 'variantId', 'variant_id'])
  const code = readRowString(variant, ['code', 'variantCode', 'variant_code'])
  return rows.filter((row) => {
    const rowId = readRowString(row, ['variantId', 'variant_id'])
    const rowCode = readRowString(row, ['variantCode', 'variant_code'])
    return (id !== '' && rowId === id) || (code !== '' && rowCode === code)
  })
}

/** Apply prod active filter before the shared account table search. */
export function filterActiveRows(rows: readonly FeatureRow[], activeFilter: string): readonly FeatureRow[] {
  const normalizedFilter = activeFilterValue(activeFilter)
  if (normalizedFilter === '') return rows
  return rows.filter((row) => activeFilterValue(row.active) === normalizedFilter)
}

/** Read Retool/SQL boolean cells without treating malformed values as inactive. */
function activeFilterValue(value: unknown): 'true' | 'false' | '' {
  const active = readNullableBoolean(value)
  if (active === null) return ''
  return active ? 'true' : 'false'
}

/** Read the first finite row number from a list of candidate fields. */
export function rowNumber(row: FeatureRow | null | undefined, keys: readonly string[]): number {
  if (row === null || row === undefined) return 0
  for (const key of keys) {
    const next = readNullableNumber(row[key])
    if (next !== null) return next
  }
  return 0
}

/** Return prod AccountFeatures XP log table header labels. */
export function logColumnHeader(key: string): string {
  if (key === 'created_at') return 'Created at'
  return startCase(key)
}

/** Return today's YYYY-MM-DD date for prod-compatible Add XP payloads. */
export function todayDate(): string {
  const now = new Date()
  const year = String(now.getFullYear())
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
