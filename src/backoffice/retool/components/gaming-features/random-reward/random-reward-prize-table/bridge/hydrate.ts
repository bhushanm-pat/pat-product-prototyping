// Reward-detail hydration on load — mirror of questline-template/hydrate.ts
// for prize-table slots. See ADR-0003 § "Load — hydration dance".
//
// Design:
//   • A pure `mergeRewardDetails(table, details)` helper that moves
//     hydrated reward atoms from `prizeItem.rewardCodes` into
//     `prizeItem.draftRewards`, preserving each atom's `rewardCode` so the
//     save path's `reward.save_reward_atoms` RPC echoes existing rows
//     instead of creating new ones.
//   • A `useRewardHydration` effect that runs when a loaded table is
//     present and has un-hydrated rewardCodes, calls `loadForCodes(codes)`
//     once, and merges the response back into state when it arrives.
//
// Failure modes handled:
//   • The hydration query returns 0 rows → we keep rewardCodes as-is.
//     Editor still loads.
//   • Partial hydration (fetched N, got N-k hits) → merge the hits, leave
//     orphan codes in rewardCodes untouched. The two-phase save still
//     carries orphans through Phase A.
//   • Re-renders don't re-fire the fetch — a ref guards per-table-code.

import { useEffect, useRef } from 'react'
import {
  indexRewardsByRewardCode,
  mergeRewardCodeHydration,
  type Reward,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { RewardDetailsBridge } from './retoolBridge'
import type {
  PrizeItem,
  PrizeTable,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'

/** Inputs for the prize-table reward-hydration effect. */
interface RewardHydrationArgs {
  table: PrizeTable
  setValue: (updater: (prev: PrizeTable) => PrizeTable) => void
  rewardDetails: RewardDetailsBridge
}

/** Run the hydration dance once per loaded prize-table code. */
export function useRewardHydration({ table, setValue, rewardDetails }: RewardHydrationArgs): void {
  const triggeredFor = useRef<string | null>(null)
  const mergedFor = useRef<string | null>(null)

  const loadedCode = table.code ?? null
  const hydrationKey = loadedCode ?? ''
  const codesToFetch = collectRewardCodes(table)
  const codesJoined = codesToFetch.join(',')

  // Fire the fetch once per loaded prize-table code when codes are present.
  useEffect(() => {
    if (loadedCode === null) return
    if (codesToFetch.length === 0) return
    if (triggeredFor.current === hydrationKey) return
    triggeredFor.current = hydrationKey
    rewardDetails.loadForCodes(codesToFetch)
  }, [hydrationKey, codesJoined, loadedCode, rewardDetails, codesToFetch])

  // Merge once when details arrive for the current load cycle.
  useEffect(() => {
    if (loadedCode === null) return
    if (mergedFor.current === hydrationKey) return
    if (rewardDetails.data.length === 0) return
    mergedFor.current = hydrationKey
    setValue((prev) => mergeRewardDetails(prev, rewardDetails.data))
  }, [hydrationKey, rewardDetails.data, loadedCode, setValue])
}

/** Collect every `rewardCode` referenced by the table's prize items —
 *  the deduplicated union of codes to hydrate. */
export function collectRewardCodes(t: PrizeTable): string[] {
  const seen = new Set<string>()
  for (const item of t.prizeItems) {
    for (const c of item.rewardCodes) seen.add(c)
  }
  return Array.from(seen)
}

/** Merge hydrated reward details into the prize table: move matched codes
 *  from `rewardCodes` into `draftRewards`. Unmatched codes stay put. */
export function mergeRewardDetails(t: PrizeTable, details: readonly Reward[]): PrizeTable {
  if (details.length === 0) return t
  const byCode = indexRewardsByRewardCode(details)
  if (byCode.size === 0) return t
  let changed = false
  const prizeItems = t.prizeItems.map((item) => {
    const next = mergeIntoItem(item, byCode)
    if (next !== item) changed = true
    return next
  })
  return changed ? { ...t, prizeItems } : t
}

/** Merge hydrated rewards into a single prize item; move codes to drafts. */
function mergeIntoItem(item: PrizeItem, byCode: ReadonlyMap<string, Reward>): PrizeItem {
  const merge = mergeRewardCodeHydration({
    rewardCodes: item.rewardCodes,
    draftRewards: item.draftRewards,
    hydratedRewards: byCode,
  })
  if (!merge.changed) return item
  return {
    ...item,
    rewardCodes: merge.rewardCodes,
    draftRewards: merge.draftRewards,
  }
}
