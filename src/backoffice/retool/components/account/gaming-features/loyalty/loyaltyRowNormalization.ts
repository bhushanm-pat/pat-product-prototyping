import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { readStringOrNumber } from '@/backoffice/retool/shared/retool'

/**
 * Projects XP balance rows onto production table keys while accepting legacy camelCase bindings.
 */
export function normalizeXpBalanceRow(row: FeatureRow): FeatureRow {
  return {
    ...row,
    id: row.id ?? row.variantId,
    code: row.code ?? row.variantCode,
    name: row.name ?? row.variantName,
    display_name: row.display_name ?? row.displayName,
    current_xp: row.current_xp ?? row.currentXp,
  }
}

/**
 * Projects XP log rows onto production modal keys while accepting legacy camelCase bindings.
 */
export function normalizeXpLogRow(row: FeatureRow): FeatureRow {
  return {
    ...row,
    created_at: row.created_at ?? row.createdAt,
    reference: row.reference ?? row.sourceReference,
  }
}

/**
 * Reads the first non-empty row field as a string.
 */
export function readRowString(row: FeatureRow | null | undefined, keys: readonly string[]): string {
  if (row === null || row === undefined) return ''
  for (const key of keys) {
    const text = readStringOrNumber(row[key])
    if (text.length > 0) return text
  }
  return ''
}
