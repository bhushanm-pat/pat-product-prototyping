import {
  DISTRIBUTION_TYPES,
  DISTRIBUTION_TYPE_LABELS,
  MUST_DROP_UNITS,
  TIER_TYPES,
  TIER_TYPE_LABELS,
  type DistributionType,
  type MustDropUnit,
  type TierType,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/types'

/** Stable test id prefix used across the jackpot tier editor. */
export const JACKPOT_TIER_TESTID_PREFIX = 'jackpot-tier'

/** Select option with a typed string value. */
export interface TypedSelectOption<TValue extends string> {
  value: TValue
  label: string
}

/** Tier type options in prod display order. */
export const TIER_TYPE_OPTIONS: readonly TypedSelectOption<TierType>[] = TIER_TYPES.map((type) => ({
  value: type,
  label: TIER_TYPE_LABELS[type],
}))

/** Distribution type options in prod display order. */
export const DISTRIBUTION_TYPE_OPTIONS: readonly TypedSelectOption<DistributionType>[] = DISTRIBUTION_TYPES.map(
  (type) => ({
    value: type,
    label: DISTRIBUTION_TYPE_LABELS[type],
  }),
)

/** Must-drop unit options in prod display order. */
export const MUST_DROP_UNIT_OPTIONS: readonly TypedSelectOption<MustDropUnit>[] = MUST_DROP_UNITS.map((unit) => ({
  value: unit,
  label: unit,
}))

/** Convert empty numeric inputs to null while preserving Number() behavior for non-empty values. */
export function parseNullableNumberInput(value: string): number | null {
  return value.length === 0 ? null : Number(value)
}

/** Convert required numeric inputs with the same behavior as the native number field path. */
export function parseRequiredNumberInput(value: string): number {
  return Number(value)
}

/** Convert Retool validation's empty-string convention into Field's optional error prop. */
export function errorText(value: string): string | undefined {
  return value.length > 0 ? value : undefined
}
