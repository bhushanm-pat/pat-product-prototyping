// Pure helpers for the RandomRewardTemplateEditor — payload build, UI<->DTO
// transforms, and placements list mutations. Kept pure so they unit-test
// cleanly without touching Retool state.

import { ONE_HOUR_MS } from './types'
import type {
  PlacementRef,
  RandomRewardTemplate,
  RandomRewardTemplateCreateBody,
  RandomRewardTemplateUpdateBody,
} from './types'

/**
 * Project the in-memory template into the flat wire body prod V2 sends.
 * Create body mirrors `functions.rsx:1829` (PostCreateRewardTemplateCopyV2).
 * Update body mirrors `functions.rsx:1890` (PostUpdateRewardTemplateV2).
 */
export function buildPayload(t: RandomRewardTemplate): RandomRewardTemplateCreateBody | RandomRewardTemplateUpdateBody {
  const placements = dedupePlacements(t.placements)
  const name = t.name.trim()
  const displayName = emptyToNull(t.displayName)
  const displayNameShort = emptyToNull(t.displayNameShort)
  const displayTagline = emptyToNull(t.displayTagline)

  if (t.id === null) {
    return {
      brandId: '0',
      name,
      active: t.active,
      test: t.test,
      available: t.available,
      miniGameTypeId: t.miniGameTypeId,
      miniGameThemeId: t.miniGameThemeId,
      prizeTableId: t.prizeTableId,
      placements,
      iconSmallClosed: emptyToNull(t.iconSmallClosed),
      iconLargeClosed: emptyToNull(t.iconLargeClosed),
      iconSmallOpen: emptyToNull(t.iconSmallOpen),
      iconLargeOpen: emptyToNull(t.iconLargeOpen),
      shopIconSmall: emptyToNull(t.shopIconSmall),
      shopIconLarge: emptyToNull(t.shopIconLarge),
      rewardDrawerIconSmall: emptyToNull(t.rewardDrawerIconSmall),
      rewardDrawerIconLarge: emptyToNull(t.rewardDrawerIconLarge),
      termUrl: emptyToNull(t.termUrl),
      displayName,
      displayNameShort,
      displayTagline,
      timeLimited: t.timeLimited,
      availableFrom: t.timeLimited ? emptyToNull(t.availableFrom) : null,
      availableTo: t.timeLimited ? emptyToNull(t.availableTo) : null,
      expirationDurationMs: t.expirationDurationMs,
      limitPerDay: t.limitPerDay,
      limitTotal: t.limitTotal,
      tags: t.tags,
    }
  }

  return {
    rewardTemplateId: t.id,
    name,
    displayTagline,
    active: t.active,
    test: t.test,
    prizeTableId: t.prizeTableId,
    miniGameThemeId: t.miniGameThemeId,
    miniGameTypeId: t.miniGameTypeId,
    placements,
    availableFrom: t.timeLimited ? emptyToNull(t.availableFrom) : null,
    availableTo: t.timeLimited ? emptyToNull(t.availableTo) : null,
    limitPerDay: t.limitPerDay,
    limitTotal: t.limitTotal,
    termUrl: emptyToNull(t.termUrl),
    timeLimited: t.timeLimited,
    iconSmallClosed: emptyToNull(t.iconSmallClosed),
    iconLargeClosed: emptyToNull(t.iconLargeClosed),
    iconSmallOpen: emptyToNull(t.iconSmallOpen),
    iconLargeOpen: emptyToNull(t.iconLargeOpen),
    shopIconLarge: emptyToNull(t.shopIconLarge),
    shopIconSmall: emptyToNull(t.shopIconSmall),
    displayName,
    displayNameShort,
    rewardDrawerIconSmall: emptyToNull(t.rewardDrawerIconSmall),
    rewardDrawerIconLarge: emptyToNull(t.rewardDrawerIconLarge),
    expirationDurationMs: t.expirationDurationMs,
    tags: t.tags,
  }
}

/** Convert the on-the-wire `expirationDurationMs` to fractional hours (UI). */
export function msToHours(ms: number): number {
  if (!Number.isFinite(ms) || ms <= 0) return 0
  return ms / ONE_HOUR_MS
}

/**
 * Convert fractional hours from the UI back to `expirationDurationMs` (wire).
 * Rounds to the nearest millisecond to avoid floating-point drift
 * (e.g. `0.1 * 3_600_000 = 360000.00000000006`).
 */
export function hoursToMs(hours: number): number {
  if (!Number.isFinite(hours) || hours <= 0) return 0
  return Math.round(hours * ONE_HOUR_MS)
}

/** Toggle a placement id into / out of the placements array. */
export function togglePlacement(placements: readonly PlacementRef[], placementTypeId: number): PlacementRef[] {
  const present = placements.some((p) => p.placementTypeId === placementTypeId)
  if (present) {
    return placements.filter((p) => p.placementTypeId !== placementTypeId)
  }
  return [...placements, { placementTypeId }]
}

/**
 * Parse the raw value of a limit-style numeric input — `''` → `null`
 * (unlimited). Accepts any non-negative integer; the validator enforces the
 * 0..4_294_967_295 upper bound.
 */
export function parseOptionalPositiveInt(value: string): number | null {
  if (value.trim().length === 0) return null
  const n = Number(value)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null
  return n
}

/** Trim and return null when the resulting string is empty. */
function emptyToNull(v: string | null): string | null {
  if (v === null) return null
  const trimmed = v.trim()
  return trimmed.length === 0 ? null : trimmed
}

/** Deduplicate placement refs by `placementTypeId`, keeping first occurrence. */
function dedupePlacements(placements: readonly PlacementRef[]): PlacementRef[] {
  const seen = new Set<number>()
  const out: PlacementRef[] = []
  for (const p of placements) {
    if (seen.has(p.placementTypeId)) continue
    seen.add(p.placementTypeId)
    out.push({ placementTypeId: p.placementTypeId })
  }
  return out
}
