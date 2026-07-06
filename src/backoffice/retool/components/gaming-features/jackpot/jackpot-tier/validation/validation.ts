import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { JackpotTier } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/types'

/** Per-field error map for JackpotTier. Empty string = no error. */
export interface TierErrors {
  code: string
  rank: string
  seed: string
  distributionType: string
  communityPoolPercentage: string
  communityWinnerCount: string
  contributionWindow: string
  maxWinAmount: string
  mustDropAmount: string
}

/** True when any field has a non-empty error. */
export function hasTierErrors(errors: TierErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Validate the seed string field — required + numeric > 0. */
function validateSeed(raw: string): string {
  if (raw.trim().length === 0) return 'Seed is required.'
  const v = Number(raw)
  if (!Number.isFinite(v) || v <= 0) {
    return 'Seed must be a number greater than 0 (accepted range 0.01–…).'
  }
  return ''
}

/** Validate the optional community pool percentage. */
function validatePoolPercentage(raw: string | null): string {
  if (raw === null || raw.length === 0) return ''
  const v = Number(raw)
  if (!Number.isFinite(v) || v < 0 || v > 1) {
    return 'Enter a percentage in decimal. Between 0 and 1. E.g. 0.25'
  }
  return ''
}

/** Validate one optional positive-integer field (winner count / contribution window). */
function validatePositiveInt(value: number | null): string {
  if (value === null) return ''
  return Number.isFinite(value) && value > 0 ? '' : 'Count should be a number > 0'
}

/** Validate optional @Positive integer fields from the admin DTO. */
function validatePositiveOptionalInt(value: number | null): string {
  if (value === null) return ''
  return Number.isInteger(value) && value > 0 ? '' : 'Must be a positive integer.'
}

/** Validate optional @Positive decimal fields from the admin DTO. */
function validatePositiveOptionalDecimal(raw: string | null): string {
  if (raw === null) return ''
  const trimmed = raw.trim()
  if (trimmed.length === 0) return ''
  const v = Number(trimmed)
  return Number.isFinite(v) && v > 0 ? '' : 'Must be a positive number.'
}

/** Validate community-distribution-only fields when distribution=community. */
function validateCommunityFields(
  tier: JackpotTier,
): Pick<TierErrors, 'communityPoolPercentage' | 'communityWinnerCount' | 'contributionWindow'> {
  if (tier.distributionType !== 'community') {
    return {
      communityPoolPercentage: '',
      communityWinnerCount: '',
      contributionWindow: '',
    }
  }
  return {
    communityPoolPercentage: validatePoolPercentage(tier.communityPoolPercentage),
    communityWinnerCount: validatePositiveInt(tier.communityWinnerCount),
    contributionWindow: validatePositiveInt(tier.contributionWindow),
  }
}

/**
 * Validate a JackpotTier per prod RSX `customValidation` strings.
 * Source-of-truth references in `JackpotPreferencesContainer.rsx`:
 *   `community_pool_percentage`: customValidation regex 0..1.
 *   `community_winner_count`: customValidation > 0.
 *   `contribution_window`: customValidation > 0.
 *   `seed`: form `required={true}`.
 *   `code`: edit form `required={true}`; create form omits it.
 *   `distribution_type`: form `required={true}`.
 *   `mustDropAmount`: when enabled and amount<=0 → wire = null/negative
 *      (per MustDropTransformer.js); surfaced as field error so the
 *      user knows the must-drop won't take effect.
 */
export function validateTier(tier: JackpotTier): TierErrors {
  const community = validateCommunityFields(tier)
  return {
    code: tier.id !== null && tier.code.trim().length === 0 ? 'Code is required.' : '',
    rank: validatePositiveOptionalInt(tier.rank),
    seed: validateSeed(tier.seed),
    distributionType:
      tier.distributionType !== 'default' && tier.distributionType !== 'community'
        ? 'Distribution Type is required.'
        : '',
    communityPoolPercentage: community.communityPoolPercentage,
    communityWinnerCount: community.communityWinnerCount,
    contributionWindow: community.contributionWindow,
    maxWinAmount: validatePositiveOptionalDecimal(tier.maxWinAmount),
    mustDropAmount:
      tier.mustDropEnabled && (!Number.isFinite(tier.mustDropAmount) || tier.mustDropAmount <= 0)
        ? 'Enter a positive amount, or uncheck Must Drop.'
        : '',
  }
}
