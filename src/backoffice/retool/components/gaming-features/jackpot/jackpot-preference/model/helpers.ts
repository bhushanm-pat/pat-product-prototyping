import type {
  EmbeddedTierRow,
  JackpotPreference,
  JackpotPreferenceCreateBody,
  JackpotPreferenceUpdateBody,
} from './types'

/**
 * Build the wire payload for preference CREATE. Mirrors the prod retool
 * `JackpotPreferencesCreatePost` body, omitting `enabled` / `tags` /
 * `suppliers` (prod create form doesn't expose them; legacy handler sets
 * `enabled=false` on create).
 *
 * `brands` is OMITTED from the React-side payload — the editor is
 * brand-blind per ADR-0005. The save RPC fills `brands` from its
 * `brand_name` arg (passed via `additionalScope.brandName` by the save
 * event script reading `configVar_BRAND_NAME.value`).
 */
export function buildPreferenceCreatePayload(pref: JackpotPreference): Omit<JackpotPreferenceCreateBody, 'brands'> {
  return {
    currency: pref.currency,
    optional: pref.optional,
    chance: pref.chance,
    minContribution: pref.minContribution,
    maxContribution: pref.maxContribution,
    title: pref.title,
    minMultiplier: pref.minMultiplier,
    maxMultiplier: pref.maxMultiplier,
    gamePreviewTag: pref.gamePreviewTag,
    type: pref.type,
    name: pref.name,
    rank: pref.rank,
    promotionUrl: pref.promotionUrl,
  }
}

/**
 * Build the wire payload for preference UPDATE. Mirrors prod retool
 * `JackpotPreferencesEditPost` body. Includes `id`, `enabled`, `tags`,
 * `suppliers`. `brands` omitted (RPC derives from brandName arg).
 */
export function buildPreferenceUpdatePayload(pref: JackpotPreference): Omit<JackpotPreferenceUpdateBody, 'brands'> {
  if (pref.id === null) {
    throw new Error('buildPreferenceUpdatePayload requires a saved preference with id')
  }
  return {
    ...buildPreferenceCreatePayload(pref),
    id: pref.id,
    enabled: pref.enabled,
    tags: pref.tags,
    suppliers: pref.suppliers,
  }
}

/**
 * The `enabled` checkbox auto-disable rule from prod
 * `JackpotPreferencesContainer.rsx`:
 *   disabled={{ !self.value && (
 *     !JackpotTiersTable.data.some(item => item.inactive === false)
 *     || (JackpotPreferenceByIdQuery.data.type === 'single'
 *         && JackpotTiersTable.data.filter(item => item.inactive === false).length > 1)
 *   )}}
 *
 * Pure mirror — true when the user is trying to enable but tier
 * invariants would forbid it.
 */
export function isEnabledToggleBlocked(
  pref: JackpotPreference,
  tiers: readonly EmbeddedTierRow[],
): { blocked: boolean; reason: string } {
  if (pref.enabled) {
    return { blocked: false, reason: '' }
  }
  const activeTiers = tiers.filter((t) => !t.inactive)
  if (activeTiers.length === 0) {
    return {
      blocked: true,
      reason: '(should have at least one active tier)',
    }
  }
  if (pref.type === 'single' && activeTiers.length > 1) {
    return {
      blocked: true,
      reason: '(SINGLE type can have only one active tier)',
    }
  }
  return { blocked: false, reason: '' }
}
