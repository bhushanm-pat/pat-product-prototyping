import { useMemo, type FC } from 'react'
import { Input } from '@/backoffice/retool/shared/ui'
import { useHydrateMissingPickerCodes } from '@/backoffice/retool/shared/pickers/common'
import {
  XpVariantPicker,
  type XpVariantOption,
  type XpVariantPickerBridge,
  type XpVariantPickerFilter,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import type { XpVariantReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'

/** Props for the XP variant reward form. */
export interface XpVariantFormProps {
  reward: XpVariantReward
  errors: RewardErrors | undefined
  picker: XpVariantPickerBridge
  onChange: (next: XpVariantReward) => void
  onRemove: () => void
}

/** Active-only filter — the embedding RewardPicker only ever wants to
 *  reward against currently-active XP variants. Saved codes whose
 *  variant has since been deactivated still hydrate (the by-codes query
 *  ignores active) and render with a "No longer available" badge in the
 *  picker's Selected pane. */
const PICKER_FILTER: XpVariantPickerFilter = { active: true }

/** Build the FormCard summary line. Mirrors prod RewardItemsModuleShin
 *  which renders `display_name (abbreviation)` falling back to `name`,
 *  joined with the xpAmount via " · ". Returns "—" when nothing is
 *  picked / typed yet. */
function buildSummary(
  reward: XpVariantReward,
  errors: RewardErrors | undefined,
  selected: XpVariantOption | undefined,
): string {
  const variantLabel = pickVariantLabel(selected, reward.variantCode)
  const joined = [variantLabel, reward.xpAmount].filter((s) => s.length > 0).join(' · ')
  return fieldSummary(joined, errors?.variantCode ?? errors?.xpAmount)
}

/** Pick the human-readable label for an XP-variant option, falling back to code. */
function pickVariantLabel(option: XpVariantOption | undefined, fallbackCode: string): string {
  if (option === undefined) return fallbackCode
  const display = option.displayName.length > 0 ? option.displayName : option.name
  if (display.length === 0) return option.code
  return option.abbreviation.length > 0 ? `${display} (${option.abbreviation})` : display
}

/** XP-variant reward form — picker-trigger that opens the shared
 *  <XpVariantPicker> modal + integer amount field. Eager-hydrates the
 *  saved variant code on mount so the trigger label shows the variant's
 *  display name instead of the raw UUID before the user opens the modal. */
export const XpVariantForm: FC<XpVariantFormProps> = ({ reward, errors, picker, onChange, onRemove }) => {
  const value = useMemo(() => (reward.variantCode.length > 0 ? [reward.variantCode] : []), [reward.variantCode])
  useHydrateMissingPickerCodes({
    enabled: reward.variantCode.length > 0,
    triggerKey: reward.variantCode,
    codes: value,
    filter: PICKER_FILTER,
    bridge: picker,
  })

  const selected = picker.knownByCode.get(reward.variantCode)
  const hasError = hasMessage(errors?.variantCode) || hasMessage(errors?.xpAmount)
  return (
    <FormCard
      type='xp_variant'
      summary={buildSummary(reward, errors, selected)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.variantCode.length === 0 || reward.xpAmount.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='XP variant' error={errors?.variantCode}>
          <XpVariantPicker
            data-testid='reward-xp-variant'
            filter={PICKER_FILTER}
            bridge={picker}
            max={1}
            value={value}
            onChange={(next) => onChange({ ...reward, variantCode: next[0] ?? '' })}
            placeholder='Select a variant…'
            error={errors?.variantCode}
          />
        </InlineField>
        <InlineField label='Amount' hint='Min: 1, Max: 2147483647' error={errors?.xpAmount}>
          <Input
            data-testid='reward-xp-amount'
            value={reward.xpAmount}
            placeholder='500'
            error={errors?.xpAmount}
            onChange={(e) => onChange({ ...reward, xpAmount: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}
