import { useMemo, type FC } from 'react'
import {
  RandomRewardPicker,
  type RandomRewardPickerBridge,
  type RandomRewardPickerFilter,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import type { RandomRewardReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import { FormCard } from './FormCard'
import { hasMessage } from './formSummary'

/** Props for the random-reward form. Replaces the previous N-dropdown
 *  surface with a single pop-up picker modal — capacity (`maxEntries`) and
 *  the `active`-only filter live on the picker itself. */
export interface RandomRewardFormProps {
  /** All random_reward entries in the current bundle (in original list order). */
  entries: readonly RandomRewardReward[]
  /** Errors per entry, keyed by the entry's original index in the full reward list. */
  errorsByIndex: Map<number, RewardErrors>
  /** Shared picker bridge declared once per editor. */
  picker: RandomRewardPickerBridge
  /** 1 for single-select (prize-table, chain-offer map item); 3 for
   *  reward-template + questline per prod parity. */
  maxEntries: number
  /** Picker filter — when true only active templates are offered. */
  activeOnly: boolean
  /** Replace every random_reward atom in the parent reward list with one
   *  atom per code in `codes`. Parent re-ranks afterwards. */
  onApplyCodes: (codes: readonly string[]) => void
  /** Remove every random_reward atom (called when the user toggles the
   *  type off). */
  onRemoveAll: () => void
}

/**
 * Random-reward form — single picker-trigger that opens a server-paginated,
 * searchable modal. On Apply, replaces the list of `random_reward` reward
 * atoms in the parent reward array with one atom per selected code.
 *
 * Validation is bundle-level (`randomRewardTemplateCode.length === 0` on
 * any atom raises "Template is required."); the picker never emits empty
 * codes, but inherited bundles can, so the form surfaces a per-entry error
 * summary in its card header.
 */
export const RandomRewardForm: FC<RandomRewardFormProps> = ({
  entries,
  errorsByIndex,
  picker,
  maxEntries,
  activeOnly,
  onApplyCodes,
  onRemoveAll,
}) => {
  const filter = useMemo<RandomRewardPickerFilter>(() => ({ active: activeOnly }), [activeOnly])
  const codes = useMemo(() => entries.map((e) => e.randomRewardTemplateCode).filter((c) => c.length > 0), [entries])
  const hasError = Array.from(errorsByIndex.values()).some((e) => hasMessage(e.randomRewardTemplateCode))
  const summary = buildSummary(entries, hasError, picker, maxEntries)
  return (
    <FormCard
      type='random_reward'
      summary={summary}
      hasError={hasError}
      onRemove={onRemoveAll}
      defaultOpen={entries.length === 0 || hasError}
    >
      <RandomRewardPicker
        data-testid='reward-rr-picker'
        filter={filter}
        bridge={picker}
        max={maxEntries}
        value={codes}
        onChange={(next) => onApplyCodes(next)}
        placeholder={maxEntries === 1 ? 'Select a template…' : 'Select templates…'}
      />
    </FormCard>
  )
}

/** Build the collapsed-form summary for the random-reward template list. */
function buildSummary(
  entries: readonly RandomRewardReward[],
  hasError: boolean,
  picker: RandomRewardPickerBridge,
  maxEntries: number,
): string {
  if (hasError) return 'One or more templates are invalid.'
  if (entries.length === 0) return '—'
  const firstCode = entries[0]?.randomRewardTemplateCode ?? ''
  const firstName = picker.knownByCode.get(firstCode)?.name ?? firstCode
  const label = firstName.length > 0 ? firstName : 'unset'
  if (entries.length === 1) return `${label} (1 / ${String(maxEntries)})`
  return `${label} · +${String(entries.length - 1)} more (${String(entries.length)} / ${String(maxEntries)})`
}
