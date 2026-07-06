/**
 * Loyalty System — pure helpers for list manipulation and payload shaping.
 *
 * Pure over the `LoyaltySystem` type; no React, no Retool SDK.
 */

import {
  type LoyaltyEvent,
  type LoyaltyLevel,
  type LoyaltyLevelBenefit,
  type LoyaltyLevelType,
  type LoyaltyPlacement,
  type LoyaltyRtp,
  type LoyaltySystem,
  type ProgressEncouragement,
  type SaveLoyaltySystem,
  type SaveLoyaltySystemPayload,
} from './types'

// Array helpers are now shared — see `@/backoffice/retool/shared/array`. Re-exported here
// so existing intra-folder imports keep working without churn.
export { reorder, removeAt, updateAt } from '@/backoffice/retool/shared/array'

/** Trim a nullable string and return null when the trimmed value is empty. */
function trimOrNull(v: string | null): string | null {
  if (v === null) return null
  const t = v.trim()
  return t.length > 0 ? t : null
}

/** Map a level benefit to the prod save-payload shape. Mirrors retool/.../GameFeatures/lib/saveLoyaltyBenefit.js. */
function benefitToPayload(b: LoyaltyLevelBenefit): Record<string, unknown> {
  return {
    label: b.label.trim(),
    type: b.type,
    // PRESENCE benefits carry no numeric value (prod saveLoyaltyBenefit.js:10).
    value: b.type === 'PRESENCE' ? null : b.value,
    iconUrl: trimOrNull(b.iconUrl),
  }
}

/** Map an editor level to the prod save payload level shape. */
export function levelToPayload(
  level: LoyaltyLevel,
  rank: number,
  levelType: LoyaltyLevelType,
): Record<string, unknown> {
  return {
    id: level.id,
    // Prod save transformer emits both `name` and `internalName` (it spreads
    // level then adds `name: level.internalName` — see
    // loyaltySystemFormStateApiTransformer.js:14-20).
    name: level.internalName.trim(),
    internalName: level.internalName.trim(),
    displayName: level.displayName.trim(),
    displayNameShort: trimOrNull(level.displayNameShort),
    scope: level.scope,
    private: level.scope === 'private',
    type: `${levelType}_level`,
    subLevel: level.subLevel,
    rank,
    xpRequired: level.xpRequired,
    xpMultiplier: level.xpMultiplier,
    xpAdvancement: level.xpAdvancement,
    hasReward: level.hasReward,
    levelRetentionDays: level.levelRetentionDays,
    iconUrlSm: trimOrNull(level.iconUrlSm),
    iconUrlLg: trimOrNull(level.iconUrlLg),
    levelUpIconUrl: trimOrNull(level.levelUpIconUrl),
    levelUpTitle: trimOrNull(level.levelUpTitle),
    secondaryIconUrl: trimOrNull(level.secondaryIconUrl),
    colorText: trimOrNull(level.colorText),
    frontendBuilderId: trimOrNull(level.frontendBuilderId),
    benefits: level.benefits.map(benefitToPayload),
  }
}

/** Map a loyalty event to the prod save-payload shape (form `events` → payload `eventTriggers`). */
function eventToPayload(event: LoyaltyEvent): Record<string, unknown> {
  return {
    name: event.name.trim(),
    type: event.type,
    currency: event.currency,
    threshold: event.threshold,
    xpPerBaseUnit: event.xpPerBaseUnit,
    // LoyaltySystemsFormGroup9.rsx: these 3 are hidden when type ==='purchase_trigger'.
    // Emit them always so the backend sees an explicit empty array on save
    // for purchase triggers (prod retool form omits, but backend tolerates).
    gameCodes: [...event.gameCodes],
    gameSuppliers: [...event.gameSuppliers],
    gameTypes: [...event.gameTypes],
  }
}

/** Map a placement entry to the prod save-payload shape. */
function placementToPayload(p: LoyaltyPlacement): Record<string, unknown> {
  return {
    placementTemplateId: p.placementTemplateId,
    theme: p.theme,
  }
}

/** Map an RTP row to the prod save-payload shape. */
function rtpToPayload(rtp: LoyaltyRtp): Record<string, unknown> {
  return {
    code: rtp.code,
    currency: rtp.currency.trim(),
    minRtp: rtp.minRtp,
    maxRtp: rtp.maxRtp,
    xpModifier: rtp.xpModifier,
    description: trimOrNull(rtp.description),
  }
}

/** Map a progress encouragement entry to the prod save-payload shape. */
function encouragementToPayload(enc: ProgressEncouragement): Record<string, unknown> {
  return {
    progressThreshold: enc.progressThreshold,
    message: enc.message.trim(),
  }
}

/** Map the editor-state loyalty system to the prod save-payload shape. Mirrors retool/.../GameFeatures/lib/loyaltySystemFormStateApiTransformer.js. */
function systemToPayload(system: LoyaltySystem): SaveLoyaltySystem {
  return {
    id: system.id,
    code: system.code,
    name: system.name.trim(),
    description: trimOrNull(system.description),
    detailsUrl: trimOrNull(system.detailsUrl),
    active: system.active,
    testOnly: system.testOnly,
    locked: system.locked,
    // Prod save-transformer (loyaltySystemFormStateApiTransformer.js:33-46)
    // spreads the form-state `general` object into the payload, which carries
    // only `type` (no `levelType`). The load-side DTO uses both `type` and
    // `levelType`, but on save only `type` is emitted — we mirror that.
    type: system.type,
    xpExpirationDays: system.xpExpirationDays,
    giveXpGoals: system.giveXpGoals,
    xpFirstGoal: system.xpFirstGoal,
    xpEveryNextGoal: system.xpEveryNextGoal,
    popupReminderIntervalDays: system.popupReminderIntervalDays,
    iconUrlSm: trimOrNull(system.iconUrlSm),
    iconUrlLg: trimOrNull(system.iconUrlLg),
    levelUpToastIconUrl: trimOrNull(system.levelUpToastIconUrl),
    xpVariantId: system.xpVariantId,
    tags: [...system.tags],
    levels: rerankedLevels(system).map((lvl, i) => levelToPayload(lvl, i + 1, system.type)),
    // Prod transformer key rename: form-state `events` → payload `eventTriggers`.
    eventTriggers: system.events.map(eventToPayload),
    placements: system.placements.map(placementToPayload),
    loyaltySystemRtps: system.loyaltySystemRtps.map(rtpToPayload),
    progressEncouragements: system.progressEncouragements.map(encouragementToPayload),
  }
}

/**
 * Re-rank levels 1..N. Prod sorts named/numbered levels by xpRequired before
 * save; time_boxed keeps user order.
 * Exported for tests and tab-level reuse.
 */
export function rerankedLevels(system: LoyaltySystem): LoyaltyLevel[] {
  const ordered =
    system.type === 'time_boxed' ? system.levels : [...system.levels].sort((a, b) => a.xpRequired - b.xpRequired)
  return ordered.map((lvl, i) => ({ ...lvl, rank: i + 1 }))
}

/**
 * Build the prod SaveLoyaltySystemRequest payload from editor state.
 */
export function buildPayload(system: LoyaltySystem): SaveLoyaltySystemPayload {
  const payload = systemToPayload(system)
  return {
    xpVariantId: system.xpVariantId,
    loyaltySystem: payload,
  }
}
