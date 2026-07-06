import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type {
  EmbeddedTierRow,
  JackpotPreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'

/** Per-field error map. Empty string = no error. */
export interface PreferenceErrors {
  currency: string
  type: string
  title: string
  name: string
  rank: string
  chance: string
  minContribution: string
  maxContribution: string
  minMultiplier: string
  maxMultiplier: string
  enabled: string
  tiers: string
}

/** True when any field has a non-empty error. */
export function hasPreferenceErrors(errors: PreferenceErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Validate one optional decimal field that must be in [0, 1] when present. */
function validateZeroOnePercent(raw: string | null): string {
  if (raw === null || raw.length === 0) return ''
  const v = Number(raw)
  if (!Number.isFinite(v) || v < 0 || v > 1) {
    return 'Must be a decimal between 0 and 1 (e.g. 0.0001).'
  }
  return ''
}

/** Validate one nullable decimal field that must be a non-negative number. */
function validateNonNegative(raw: string | null): string {
  if (raw === null || raw.length === 0) return ''
  const v = Number(raw)
  if (!Number.isFinite(v) || v < 0) {
    return 'Must be a non-negative number.'
  }
  return ''
}

/** Prod HTTP update model annotates `rank` as @Positive; create does not. */
function validateUpdateRank(pref: JackpotPreference): string {
  if (pref.id === null || pref.rank === null) return ''
  if (!Number.isInteger(pref.rank) || pref.rank <= 0) {
    return 'Rank must be a positive integer on update.'
  }
  return ''
}

/** Cross-field enabled guard message — empty when no problem. */
function validateEnabled(pref: JackpotPreference, tiers: readonly EmbeddedTierRow[]): string {
  if (!pref.enabled) return ''
  const activeTiers = tiers.filter((t) => !t.inactive)
  if (activeTiers.length === 0 && tiers.length > 0) {
    return 'Cannot enable: at least one active tier is required.'
  }
  if (pref.type === 'single' && activeTiers.length > 1) {
    return 'Cannot enable: single-type preference may have at most one active tier.'
  }
  return ''
}

/**
 * Validate a JackpotPreference. Mirrors prod RSX validators verbatim:
 *   `chance`: NumberInput min=0, max=1, decimalPlaces=7.
 *   `currency`: Select required (handler also enforces).
 *   `type`: Select required.
 *   `min/max contribution`: client-side hint when value is non-numeric.
 *   `enabled`: cross-field guard from prod `UpdatePreferenceEnabled
 *     disabled` binding.
 */
export function validatePreference(pref: JackpotPreference, tiers: readonly EmbeddedTierRow[]): PreferenceErrors {
  return {
    currency: pref.currency === 'GC' || pref.currency === 'SC' ? '' : 'Currency is required.',
    type: pref.type === null ? 'Type is required.' : '',
    title: '',
    name: '',
    rank: validateUpdateRank(pref),
    chance: validateZeroOnePercent(pref.chance),
    minContribution: validateNonNegative(pref.minContribution),
    maxContribution: validateNonNegative(pref.maxContribution),
    minMultiplier: validateNonNegative(pref.minMultiplier),
    maxMultiplier: validateNonNegative(pref.maxMultiplier),
    enabled: validateEnabled(pref, tiers),
    tiers: '',
  }
}
