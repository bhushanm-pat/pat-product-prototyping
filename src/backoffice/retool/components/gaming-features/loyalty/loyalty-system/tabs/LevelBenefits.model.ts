import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import {
  LOYALTY_BENEFIT_TYPES,
  LoyaltyLevelBenefit,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { LevelErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
export { readNullableString as emptyBenefitUrlToNull } from '@/backoffice/retool/shared/retool'

/** Benefit type options surfaced by prod's benefit modal. */
export const BENEFIT_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'PRESENCE', label: 'PRESENCE' },
  { value: 'PERCENTAGE', label: 'PERCENTAGE' },
]

/** Modal state for adding or editing a benefit row. */
export interface BenefitModalState {
  mode: 'add' | 'edit'
  idx: number
}

/** Save one modal benefit back into the level's ordered benefit list. */
export function saveBenefitDraft(
  benefits: readonly LoyaltyLevelBenefit[],
  modalState: BenefitModalState | null,
  benefit: LoyaltyLevelBenefit,
): LoyaltyLevelBenefit[] {
  if (modalState === null) return [...benefits]
  if (modalState.mode === 'add') return [...benefits, benefit]
  return benefits.map((current, index) => (index === modalState.idx ? benefit : current))
}

/** Existing labels used to validate uniqueness, excluding the row being edited. */
export function existingBenefitLabels(
  benefits: readonly LoyaltyLevelBenefit[],
  modalState: BenefitModalState,
): readonly string[] {
  return benefits
    .map((benefit, index) => (modalState.mode === 'edit' && index === modalState.idx ? '' : benefit.label))
    .filter((label) => label.length > 0)
}

/** True when any saved benefit row has a validation error. */
export function hasSavedBenefitErrors(errors: LevelErrors): boolean {
  return (
    errors.benefits?.some(
      (benefit) =>
        benefit.label !== undefined ||
        benefit.type !== undefined ||
        benefit.value !== undefined ||
        benefit.iconUrl !== undefined,
    ) === true
  )
}

/** Apply benefit-type changes, preserving prod's PRESENCE value clearing behavior. */
export function patchBenefitType(draft: LoyaltyLevelBenefit, nextType: string): LoyaltyLevelBenefit {
  if (!isOneOf(nextType, LOYALTY_BENEFIT_TYPES)) return draft
  const type = nextType
  return {
    ...draft,
    type,
    value: type === 'PRESENCE' ? null : (draft.value ?? 0),
  }
}

/** Format the optional percentage value suffix shown in saved benefit rows. */
export function formatBenefitValueSuffix(benefit: LoyaltyLevelBenefit): string {
  return benefit.type === 'PERCENTAGE' && benefit.value !== null ? ` — ${String(Math.round(benefit.value * 100))}%` : ''
}
