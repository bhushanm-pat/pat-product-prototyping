import type { EmbeddedTierRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import { readNullableNumber } from '@/backoffice/retool/shared/retool'
export { readNullableString as emptyCellToNull } from '@/backoffice/retool/shared/retool'

/** Sparse inline edits for prod `JackpotTiersTable` chance/stake cells. */
export type TierDraftById = Partial<Record<number, Partial<EmbeddedTierRow>>>

/** Draft rows source guard so Retool reloads discard stale cell edits. */
export interface TierDraftState {
  source: readonly EmbeddedTierRow[]
  byId: TierDraftById
}

/** Empty immutable draft map used when a Retool reload invalidates local cell edits. */
export const EMPTY_TIER_DRAFTS: TierDraftById = Object.freeze({})

/** Aggregate of active-tier sums for the chances-table summary row. */
export interface TierSums {
  chance: number
  stake: number
}

/** Compute active chance and active stake sums for the summary row. */
export function computeTierSums(tiers: readonly EmbeddedTierRow[]): TierSums {
  let chance = 0
  let stake = 0
  for (const tier of tiers) {
    if (tier.inactive) continue
    chance += finiteCellNumber(tier.chance)
    stake += finiteCellNumber(tier.contributionStake)
  }
  return { chance, stake }
}

/** Return active drafts only when they belong to the same Retool tier source array. */
export function getActiveTierDrafts(draft: TierDraftState, source: readonly EmbeddedTierRow[]): TierDraftById {
  return draft.source === source ? draft.byId : EMPTY_TIER_DRAFTS
}

/** Apply active draft cells on top of Retool-provided tier rows. */
export function applyTierDrafts(
  tiers: readonly EmbeddedTierRow[],
  draftById: TierDraftById,
): readonly EmbeddedTierRow[] {
  return tiers.map((row) => ({
    ...row,
    ...(draftById[row.id] ?? {}),
  }))
}

/** Merge one inline cell edit into the draft map for the current Retool tier source. */
export function patchTierDraft(
  previous: TierDraftState,
  source: readonly EmbeddedTierRow[],
  id: number,
  patch: Partial<EmbeddedTierRow>,
): TierDraftState {
  const currentById = previous.source === source ? previous.byId : EMPTY_TIER_DRAFTS
  return {
    source,
    byId: {
      ...currentById,
      [id]: {
        ...(currentById[id] ?? {}),
        ...patch,
      },
    },
  }
}

/** Whether active tier chance values satisfy prod's save invariant. */
export function isChanceSumValid(sums: TierSums): boolean {
  return sums.chance === 1
}

/** Whether active tier contribution stake values satisfy prod's save invariant. */
export function isStakeSumValid(sums: TierSums): boolean {
  return sums.stake <= 1
}

/** Compute CCS display from NCS, preserving existing non-finite fallback behavior. */
export function computeComplementContributionStake(tier: EmbeddedTierRow): number {
  if (tier.nextContributionStake === null || tier.nextContributionStake === undefined) return 1
  const nextContributionStake = readNullableNumber(tier.nextContributionStake)
  return nextContributionStake === null ? 0 : 1 - nextContributionStake
}

/** Parse an optional numeric table cell for summary totals. */
function finiteCellNumber(value: unknown): number {
  return readNullableNumber(value) ?? 0
}
