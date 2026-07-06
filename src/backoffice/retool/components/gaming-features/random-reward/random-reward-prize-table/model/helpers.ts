// Pure helpers for the Prize Table editor. No React imports. No validation —
// only list-shaping, probability math, and save-payload projection.
//
// All probability math goes through integer thousandths (Math.round(p*1000)) so
// we never accumulate float error. The sum-equals-100 check and the
// Equalize/Normalize writers all reason in integer thousandths and only convert
// back to decimal at the end.

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { assertSavedAtomsMatchSlots, type SavedAtom } from '@/backoffice/retool/shared/retool'
import type { PrizeItem, PrizeItemPayload, PrizeTable, PrizeTablePayload, SavePrizeTablePayload } from './types'
import { rerankItems, round3 } from './probability'

export type { SavedAtom }

export {
  MAX_PRIZE_ITEMS,
  MIN_PRIZE_ITEMS,
  PROBABILITY_TOTAL_THOUSANDTHS,
  addItem,
  equalize,
  equalizeRemainingInto,
  generateRandomPrizeTable,
  normalizeToHundred,
  probabilitySum,
  probabilitySumThousandths,
  remainingForItem,
  removeItemAt,
  rerankItems,
  round3,
  sumsToHundred,
  swapAt,
  toThousandths,
} from './probability'

/**
 * Phase-B save-payload projection. Emits the exact shape prod
 * CreatePrizeTableRequest / UpdatePrizeTableRequest accepts: each prize item
 * carries only `name`, `rank`, `probability`, `rewardCodes`, plus `id` for
 * existing rows. Reranks items 1..N and rounds probabilities to 3 decimals.
 *
 * This projection is called continuously by useEditableEntity to populate
 * Retool's `formState` output. It is NOT the final save payload — the save
 * event script first runs Phase A (rewardAtomsSave), splices the returned
 * codes into this shape, and only then sends it to the feature save query.
 * See ADR-0003 and buildFormState below.
 */
export function buildSavePayload(table: PrizeTable): SavePrizeTablePayload {
  const prizeItems = rerankItems(table.prizeItems).map(toPrizeItemPayload)
  const prizeTable: PrizeTablePayload = {
    id: table.id,
    code: table.code,
    name: table.name,
    tags: [...table.tags],
    prizeItems,
  }
  return { prizeTable }
}

/** Project one in-memory prize item to prod's prize-item request DTO. */
function toPrizeItemPayload(item: PrizeItem): PrizeItemPayload {
  const payload: PrizeItemPayload = {
    name: item.name,
    rank: item.rank,
    probability: round3(item.probability),
    rewardCodes: [...item.rewardCodes],
  }
  if (item.id !== null) payload.id = item.id
  return payload
}

// Saving a prize table happens in two server calls:
//   1. POST the new reward atoms (the `gc_coin`, `free_spin`, … records the
//      user added in the picker). The server creates rows in `reward.reward`
//      and returns a list of new `rewardCode` UUIDs in the same order.
//   2. POST the prize table itself, with each prize item referencing those
//      UUIDs in `rewardCodes: string[]`.
// `collectDraftAtoms` runs at step 1; `spliceRewardCodes` runs between 1
// and 2 to attach the returned UUIDs to the right prize items.

/** A reward the user just added in the picker, plus the prize-item slot it
 *  belongs to. The slot is needed because step 1 returns a flat list and we
 *  need to know which prize item each new `rewardCode` ends up under. */
export interface DraftAtomSlot {
  atom: Reward
  itemIndex: number
  rewardIndex: number
}

/**
 * Flatten every prize item's newly-added rewards into a single list, tagging
 * each one with its `(itemIndex, rewardIndex)` so the caller can rejoin the
 * server response back into the right prize item.
 */
export function collectDraftAtoms(table: PrizeTable): DraftAtomSlot[] {
  const out: DraftAtomSlot[] = []
  table.prizeItems.forEach((item, itemIndex) => {
    item.draftRewards.forEach((atom, rewardIndex) => {
      out.push({ atom, itemIndex, rewardIndex })
    })
  })
  return out
}

/**
 * Splice the parallel `saved[]` response from `rewardAtomsSave` back into
 * each prize item's `rewardCodes`, then clear `draftRewards`. The result is
 * a PrizeTable whose every prize item carries codes only — ready for
 * `buildSavePayload`.
 *
 * Throws on length mismatch: it means either the save RPC returned the
 * wrong row count or the caller passed mismatched `slots`.
 */
export function spliceRewardCodes(
  table: PrizeTable,
  slots: readonly DraftAtomSlot[],
  saved: readonly SavedAtom[],
): PrizeTable {
  assertSavedAtomsMatchSlots(slots, saved)
  const codesByItem = new Map<number, string[]>()
  slots.forEach((s, i) => {
    const savedAtom = saved[i]
    if (savedAtom === undefined) return
    const code = savedAtom.rewardCode
    const arr = codesByItem.get(s.itemIndex) ?? []
    arr.push(code)
    codesByItem.set(s.itemIndex, arr)
  })

  return {
    ...table,
    prizeItems: table.prizeItems.map((item, i) => {
      const newCodes = codesByItem.get(i) ?? []
      if (newCodes.length === 0) {
        return { ...item, draftRewards: [] }
      }
      return {
        ...item,
        rewardCodes: [...item.rewardCodes, ...newCodes],
        draftRewards: [],
      }
    }),
  }
}

/**
 * The save payload the editor publishes to Retool every render. The Retool
 * save-event script consumes all three fields:
 *
 *   - `prizeTable` — the prize table itself (name, items, probabilities,
 *      and `rewardCodes: string[]` per item). Sent to the prize-table
 *      create/update endpoint after the reward atoms are persisted.
 *   - `atoms` — every reward the user just added in the picker, flattened.
 *      Sent first to the reward-creation endpoint; the response carries
 *      one new `rewardCode` per atom in the same order.
 *   - `atomSlots` — parallel to `atoms`. Each entry records the
 *      `(itemIndex, rewardIndex)` of the atom inside `prizeTable.prizeItems`
 *      so the script can splice each new `rewardCode` back into the right
 *      prize item before sending the prize-table call.
 */
export interface PrizeTableFormState {
  prizeTable: PrizeTablePayload
  atoms: ApiAtom[]
  atomSlots: { itemIndex: number; rewardIndex: number }[]
}

/** Reward atom shape that goes on the wire to the reward-creation endpoint:
 *  the full `Reward` minus three fields the production admin retool also
 *  drops (see `cleanAtomForApi`). */
export type ApiAtom = Omit<Reward, 'name' | 'rank' | 'rewardCode'>

/**
 * Build the wire shape of a reward atom for the reward-creation endpoint
 * (`POST /v1/admin/reward/create-or-update`).
 *
 * Drops three fields the production admin retool also drops:
 *   - `name` — the picker never lets the user set it; sending null adds
 *     no information.
 *   - `rank` — atom-level ordering inside a prize item is not user-facing
 *     and the backend treats absent as 0 anyway.
 *   - `rewardCode` — every save creates fresh reward rows; we never echo
 *     existing reward UUIDs through this endpoint.
 *
 * Matching the production admin retool field set means the React output
 * can flow into the production retool save handler unchanged.
 */
export function cleanAtomForApi(atom: Reward): ApiAtom {
  const { name: _name, rank: _rank, rewardCode: _rewardCode, ...rest } = atom
  return rest as ApiAtom
}

/**
 * Build the save payload the editor publishes to Retool. Returns the prize
 * table, the flattened list of newly-added reward atoms (cleaned via
 * `cleanAtomForApi`), and the slot descriptors that let the save-event
 * script rejoin the new `rewardCode`s back into the right prize items.
 */
export function buildFormState(table: PrizeTable): PrizeTableFormState {
  const slots = collectDraftAtoms(table)
  return {
    prizeTable: buildSavePayload(table).prizeTable,
    atoms: slots.map((s) => cleanAtomForApi(s.atom)),
    atomSlots: slots.map((s) => ({
      itemIndex: s.itemIndex,
      rewardIndex: s.rewardIndex,
    })),
  }
}
