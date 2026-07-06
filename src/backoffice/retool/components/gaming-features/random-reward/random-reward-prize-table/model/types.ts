// Prize-table DTO types + loader coercion. Matches prod engagement-crm
// PrizeItemRequest / PrizeItemUpdateRequest byte-for-byte on the wire:
// every prize item carries `rewardCodes: string[]` — UUID references into
// the global reward.reward table — never embedded reward atoms.
//
// In-memory, every prize item ALSO carries a UI-only `draftRewards: Reward[]`
// field holding staged atoms the user is editing through the shared
// RewardPicker. The two-phase save flow (see ADR-0003) translates
// draftRewards → Phase A (rewardAtomsSave) → rewardCodes before the feature
// save RPC fires. draftRewards is never serialized to the feature DTO.
//
// On load, the editor fires `fetchRewardDetailsByCodes` to hydrate existing
// rewardCodes into editable atoms (see hydrate.ts:useRewardHydration).

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { defineDto, nullableNumber, requiredNumber, requiredString, stringArray } from '@/backoffice/retool/shared/dto'
import { asRecord } from '@/backoffice/retool/shared/retool'

/**
 * One prize item inside a prize table. Probability is a percentage
 * (0.01..100, three-decimal precision). `rewardCodes` is the canonical wire
 * linkage matching prod's PrizeItemRequest.rewardCodes (List<String>).
 * `draftRewards` is UI-only staging for the RewardPicker.
 */
export interface PrizeItem {
  /**
   * Server-assigned numeric id when loaded; null when creating. Tightened
   * from `number | string | null` per audit G-COMP-06 — prod's
   * `PrizeItemUpdateRequest.id` is always `Long`; the demo never mixes
   * code into this slot.
   */
  id: number | null
  /** Item label. 3–256 chars. Prod regex `^[a-zA-Z0-9\s\-%_.]+$`. */
  name: string
  /** 0..64 among the sibling items. Prod @Min(0) @Max(64) on PrizeItemRequest. */
  rank: number
  /** Percentage weight (0.01..100, three-decimal precision). */
  probability: number
  /**
   * Codes of persisted rewards (reward.reward.code UUIDs). Populated on
   * load and after the two-phase save's Phase A splice. The Phase-B
   * payload sent to save_random_reward_prize_table carries ONLY this field
   * (plus name/rank/probability); draftRewards is stripped.
   */
  rewardCodes: string[]
  /**
   * UI-only — reward atoms staged by the shared RewardPicker. Hydrated
   * from rewardCodes on load (see hydrate.ts:mergeRewardDetails). Never
   * serialized to the feature save DTO. After each successful save this
   * is reset to [].
   */
  draftRewards: Reward[]
}

/**
 * Editable prize table. `prizeItems.length` must be ≥ 2; sum of probabilities
 * must equal 100.000 at save time.
 */
export interface PrizeTable {
  /** Server-assigned numeric id when loaded, null on create. */
  id: number | null
  /** Server UUID, null on create. */
  code: string | null
  /** Display name of the table. 3–256 chars. UNIQUE per brand in the DB. */
  name: string
  /** Brand-scoped tag list. Carried on the wire (sent by prod retool, persisted
   *  in random_reward.random_reward_prize_table.tags). */
  tags: string[]
  /** Prize items. */
  prizeItems: PrizeItem[]
}

/**
 * Wire item sent to prod admin
 * `CreatePrizeTableRequest` / `UpdatePrizeTableRequest`; mirrors
 * retool/remote-admin/apps/admin/GameFeatures/lib/NewRewardEngineSubmitHandler.js.
 */
export interface PrizeItemPayload {
  /** Present only for existing items; new items omit id, matching prod Retool. */
  id?: number
  name: string
  rank: number
  probability: number
  rewardCodes: string[]
}

/**
 * Wire table sent to prod admin
 * `CreatePrizeTableRequest` / `UpdatePrizeTableRequest`; mirrors
 * retool/remote-admin/apps/admin/GameFeatures/functions.rsx prize-table bodies.
 */
export interface PrizeTablePayload {
  id?: number | null
  code?: string | null
  name: string
  tags: string[]
  prizeItems: PrizeItemPayload[]
}

/** Save-payload shape consumed by `random_reward.save_prize_table`. */
export interface SavePrizeTablePayload {
  prizeTable: PrizeTablePayload
}

/** Factory for a blank prize item with the given rank. */
export function blankPrizeItem(rank: number, probability = 0): PrizeItem {
  return {
    id: null,
    name: '',
    rank,
    probability,
    rewardCodes: [],
    draftRewards: [],
  }
}

/**
 * Mirrors prod engagement admin DTOs `PrizeItemRequest`,
 * `CreatePrizeTableRequest`, and `UpdatePrizeTableRequest` as wired by
 * GameFeatures `PostCreatePrizeTableV2` / `PostUpdatePrizeTableV2`.
 * `draftRewards` is UI-only — the prod DTO does NOT carry it; it stays empty
 * on load and is hydrated post-load by the two-phase reward splice (ADR-0003).
 */
const prizeItemDto = defineDto<PrizeItem>({
  identity: null,
  fields: {
    id: nullableNumber('id'),
    name: requiredString('name'),
    // `rank` accepts only direct number per the legacy hand-roll —
    // `coerceProbability` parses numeric strings but `rank` did not.
    rank: {
      kind: 'custom',
      camel: 'rank',
      snake: 'rank',
      empty: 0,
      coerce: (raw) => (typeof raw === 'number' ? raw : 0),
    },
    probability: requiredNumber('probability'),
    rewardCodes: stringArray('rewardCodes'),
    draftRewards: {
      kind: 'custom',
      camel: 'draftRewards',
      snake: 'draft_rewards',
      empty: [],
      // UI-only: never populated from the wire payload. The reward-hydration
      // hook splices atoms in after the load completes.
      coerce: () => [],
    },
  },
})

const prizeTableDto = defineDto<PrizeTable>({
  fields: {
    id: nullableNumber('id'),
    code: {
      // Required-string identity already filtered empty/missing — keep `code`
      // as `string | null` to match the interface.
      kind: 'string|null',
      camel: 'code',
      snake: 'code',
      empty: null,
    },
    name: requiredString('name'),
    tags: stringArray('tags'),
    prizeItems: {
      kind: 'array',
      camel: 'prizeItems',
      snake: 'prize_items',
      empty: [],
      coerceElement: (raw) => coercePrizeItem(raw),
    },
  },
})

/**
 * Default `new` mode prize table: 3 items at 33.333/33.333/33.334 probability.
 * Picking 3 items (minimum realistic sum-to-100) means the probability
 * constraint starts satisfied; the user only has to fill names and pick
 * rewards to unlock Save.
 *
 * The 3 items are seeded from `blankPrizeItem` (not from the empty DTO seed)
 * to preserve the prod-parity 33.333/33.333/33.334 probabilities.
 */
export const EMPTY_PRIZE_TABLE: PrizeTable = {
  ...prizeTableDto.Empty,
  prizeItems: [blankPrizeItem(1, 33.333), blankPrizeItem(2, 33.333), blankPrizeItem(3, 33.334)],
}

/**
 * Coerce a raw `random_reward_prize_tables_get` response into a strict-typed
 * PrizeTable. Returns null when the input isn't a plausible prize table so
 * the editor falls back to "new" mode. `draftRewards` starts empty — the
 * hydration hook moves codes into it after the rewardsByCodes fetch
 * resolves.
 */
export function coerceLoadedPrizeTable(raw: unknown): PrizeTable | null {
  return prizeTableDto.coerce(raw)
}

/**
 * Coerce a loose prize-item-shaped value into a strict-typed PrizeItem.
 * Always returns a value (never null) — malformed inputs degrade to the
 * empty seed plus whatever fields parsed successfully.
 */
export function coercePrizeItem(raw: unknown): PrizeItem {
  // `null` / non-object inputs degrade to a fully-empty record (matches the
  // legacy hand-roll: `asRecord(raw)` returned `{}` and every field fell
  // back to its empty default).
  const r = asRecord(raw)
  const out = prizeItemDto.coerce(r)
  return out !== null ? out : { ...prizeItemDto.Empty }
}
