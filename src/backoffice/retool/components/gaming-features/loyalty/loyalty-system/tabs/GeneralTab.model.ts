import type { LoyaltyLevelType } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import { parsePositiveInt } from '@/backoffice/retool/shared/numeric'
import { dedupeTags, normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'
export { readNullableString as emptyToNull } from '@/backoffice/retool/shared/retool'

/** Select option for a loyalty-system level type. */
export interface LoyaltyLevelTypeOption {
  value: LoyaltyLevelType
  label: string
}

const BASE_LEVEL_TYPE_OPTIONS: readonly LoyaltyLevelTypeOption[] = [
  { value: 'named', label: 'Named' },
  { value: 'numbered', label: 'Numbered' },
]

/**
 * Build level-type options that mirror prod labels. The `time_boxed` value is
 * gated by the LoyaltyClubTimeBoxedSystemEnabled config-var.
 */
export function buildLevelTypeOptions(timeBoxedEnabled: boolean): readonly LoyaltyLevelTypeOption[] {
  if (!timeBoxedEnabled) return BASE_LEVEL_TYPE_OPTIONS
  return [...BASE_LEVEL_TYPE_OPTIONS, { value: 'time_boxed', label: 'Timeboxed' }]
}

/** Parse an id-keyed XP picker value back into prod `xpVariantId`. */
export function parseXpVariantId(raw: string | null): number {
  return parsePositiveInt(raw) ?? 0
}

/** Normalize a free-form loyalty tag using the prod-compatible tag alphabet. */
export function normalizeLoyaltyTag(tag: string): string {
  return normalizeTagText(tag)
}

/** Deduplicate normalized loyalty tags while preserving first occurrence order. */
export function dedupeLoyaltyTags(tags: readonly string[]): string[] {
  return dedupeTags(tags)
}
