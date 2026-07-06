import { FINAL_WINDOW_MS, VAULT_PACK_CAP, VAULT_STAR_RATE } from '@/app/data/prototypes/frontierTrail'

export type SetCardState = 'claimable' | 'one-away' | 'done' | 'started' | 'empty'

export interface JournalSetProgress {
  setId: string
  owned: number
  total: number
}

export interface TrailMeterPercentInput {
  ticks: number
  target: number
  isCapped: boolean
}

export interface VaultPreviewInput {
  endDate: string
  nowMs: number
  seasonEnded: boolean
  starBalance: number
  finalWindowMs?: number
  starRate?: number
  packCap?: number
}

export interface VaultPreviewModel {
  starBalance: number
  previewPacks: number
  conversionText: string
  starRate: number
  packCap: number
}

const STATE_TAGS: Record<SetCardState, string | null> = {
  claimable: 'Claim!',
  'one-away': '1 away',
  done: 'Done',
  started: null,
  empty: null,
}

/** Returns the visible state bucket for one journal set card. */
export function getSetCardState(owned: number, total: number, claimed: boolean): SetCardState {
  if (owned >= total && total > 0) return claimed ? 'done' : 'claimable'
  if (owned === total - 1) return 'one-away'
  return owned > 0 ? 'started' : 'empty'
}

/** Returns the visible tag for a set card, with progress states outranking spotlight. */
export function getSetCardTag(
  state: SetCardState,
  setId: string,
  spotlightSetId: string | undefined,
): { label: string | null; isSpotlight: boolean } {
  const stateTag = STATE_TAGS[state]
  if (stateTag !== null) return { label: stateTag, isSpotlight: false }

  const isSpotlight = setId === spotlightSetId
  return { label: isSpotlight ? 'Spotlight' : null, isSpotlight }
}

/** Returns an album progress percent, guarding the empty-album case. */
export function calculateProgressPercent(totalOwned: number, totalCards: number): number {
  return totalCards > 0 ? Math.round((totalOwned / totalCards) * 100) : 0
}

/** Returns the Trail Meter fill percent used by the journal action rail. */
export function calculateTrailMeterPercent({ ticks, target, isCapped }: TrailMeterPercentInput): number {
  if (isCapped) return 100
  return target > 0 ? Math.round((ticks / target) * 100) : 0
}

/** Counts completed, unclaimed sets in the current album progress model. */
export function getClaimableSetCount(sets: readonly JournalSetProgress[], claimedSets: ReadonlySet<string>): number {
  return sets.filter((set) => set.owned >= set.total && set.total > 0 && !claimedSets.has(set.setId)).length
}

/** Returns whether the whole album can claim its season rewards. */
export function isAlbumComplete(totalOwned: number, totalCards: number): boolean {
  return totalCards > 0 && totalOwned >= totalCards
}

/** Normalizes compact reward labels for the journal hero strip. */
export function normalizeRewardLabel(label: string): string {
  if (label === 'Free Spins') return 'Spins'
  if (label === 'Free SC') return 'SC'
  return label
}

/** Builds the final-window Trail Vault preview line primitives, or null when hidden. */
export function buildVaultPreview({
  endDate,
  nowMs,
  seasonEnded,
  starBalance,
  finalWindowMs = FINAL_WINDOW_MS,
  starRate = VAULT_STAR_RATE,
  packCap = VAULT_PACK_CAP,
}: VaultPreviewInput): VaultPreviewModel | null {
  const msUntilEnd = Date.parse(endDate) - nowMs

  if (seasonEnded || starBalance <= 0 || !Number.isFinite(msUntilEnd) || msUntilEnd > finalWindowMs) return null

  const previewPacks = starRate > 0 ? Math.min(Math.floor(starBalance / starRate), packCap) : 0
  const packLabel = previewPacks === 1 ? 'Pack' : 'Packs'

  return {
    starBalance,
    previewPacks,
    conversionText: previewPacks > 0 ? `${String(previewPacks)} Trail ${packLabel}` : 'nothing yet',
    starRate,
    packCap,
  }
}
