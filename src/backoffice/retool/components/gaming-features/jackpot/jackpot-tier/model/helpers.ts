import type { JackpotTier, JackpotTierCreateBody, JackpotTierUpdateBody, MustDropUnit } from './types'

/** Seconds per Minute / Hour / Day. */
export const MUST_DROP_UNIT_SECONDS: Readonly<Record<MustDropUnit, number>> = {
  Minutes: 60,
  Hours: 3600,
  Days: 86400,
}

/**
 * Editor amount + unit + enabled flag → wire `mustDropWindow` (seconds).
 * Mirrors prod `MustDropTransformer.js` semantics:
 *   if (!mustDropEnabled) return null
 *   if (amount === 0)     return null
 *   else                  return amount * unit-multiplier
 */
export function mustDropToSeconds(enabled: boolean, amount: number, unit: MustDropUnit): number | null {
  if (!enabled) return null
  if (!Number.isFinite(amount) || amount === 0) return null
  return Math.round(amount * MUST_DROP_UNIT_SECONDS[unit])
}

/**
 * Wire `must_drop_window` (seconds) → editor display amount in the
 * given unit. Mirrors prod `transformer7.js`:
 *   if (!must_drop_enabled) return 0
 *   else                    return Math.floor(seconds / unit-multiplier)
 *
 * `enabled=false` always yields amount=0 regardless of seconds.
 */
export function secondsToMustDropAmount(enabled: boolean, seconds: number | null, unit: MustDropUnit): number {
  if (!enabled) return 0
  if (seconds === null || !Number.isFinite(seconds)) return 0
  return Math.floor(seconds / MUST_DROP_UNIT_SECONDS[unit])
}

/**
 * Build the wire payload for tier CREATE
 * (`POST /v1/admin/CreateJackpotTemplateRequest`). Does NOT include
 * `code`; prod service generates it on create. Does NOT include
 * `mustDropWindow` (admin create omits it).
 */
export function buildTierCreatePayload(tier: JackpotTier): JackpotTierCreateBody {
  return {
    prefId: tier.prefId,
    title: tier.title,
    inactive: tier.inactive,
    type: tier.type,
    seed: tier.seed,
    distributionType: tier.distributionType,
    communityPoolPercentage: tier.distributionType === 'community' ? tier.communityPoolPercentage : null,
    communityWinnerCount: tier.distributionType === 'community' ? tier.communityWinnerCount : null,
    contributionWindow: tier.distributionType === 'community' ? tier.contributionWindow : null,
    maxWinAmount: tier.maxWinAmount,
    rank: tier.rank,
  }
}

/**
 * Build the wire payload for tier UPDATE
 * (`POST /v1/admin/UpdateJackpotTemplateRequest`). Adds `id` and
 * `mustDropWindow` (seconds) on top of the create payload.
 */
export function buildTierUpdatePayload(tier: JackpotTier): JackpotTierUpdateBody {
  if (tier.id === null) {
    throw new Error('buildTierUpdatePayload requires a saved tier with id')
  }
  return {
    ...buildTierCreatePayload(tier),
    id: tier.id,
    code: tier.code,
    mustDropWindow: mustDropToSeconds(tier.mustDropEnabled, tier.mustDropAmount, tier.mustDropUnit),
  }
}

/**
 * Hydrate a freshly-loaded tier row's UX-state fields
 * (`mustDropEnabled` / `mustDropAmount` / `mustDropUnit`) from the wire
 * `must_drop_window` seconds value plus the GET-query-derived
 * `must_drop_enabled` column. Default unit is Hours per prod
 * `UpdateTemplateMustDropSelect.value` initial.
 */
export function hydrateTierMustDrop(
  tier: JackpotTier,
  rawMustDropWindow: number | null,
  rawMustDropEnabled: boolean,
): JackpotTier {
  const enabled = rawMustDropEnabled || (rawMustDropWindow !== null && rawMustDropWindow !== 0)
  const unit: MustDropUnit = 'Hours'
  return {
    ...tier,
    mustDropEnabled: enabled,
    mustDropUnit: unit,
    mustDropAmount: secondsToMustDropAmount(enabled, rawMustDropWindow, unit),
  }
}
