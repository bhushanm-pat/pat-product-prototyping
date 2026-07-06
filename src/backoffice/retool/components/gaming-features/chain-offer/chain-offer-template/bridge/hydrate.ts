// Reward-detail hydration on load — mirror of questline-template/hydrate.ts
// + random-reward-prize-table/hydrate.ts for chain-offer FREE items. See
// ADR-0003 § "Load — hydration dance" and prod
// `ChainOfferTemplateEditToggler.js:165-226`.
//
// Design:
//   • A pure `mergeRewardDetails(template, details)` helper that moves
//     hydrated reward atoms from `item.rewardCodes` into `item.draftRewards`
//     (FREE items only), preserving each atom's `rewardCode` so the save
//     path's `reward.save_reward_atoms` RPC echoes existing rows instead of
//     creating new ones.
//   • A `useRewardHydration` effect that runs when a loaded template is
//     present and has un-hydrated FREE-item rewardCodes, calls
//     `loadForCodes(codes)` once, and merges the response back into state.
//
// Failure modes handled:
//   • The hydration query returns 0 rows for the requested codes → keep
//     `rewardCodes` as-is. Editor still loads.
//   • Partial hydration → merge the hits, leave orphan codes in rewardCodes.
//   • Re-renders don't re-fire the fetch — a ref guards per-templateCode.

import { useEffect, useRef } from 'react'
import {
  indexRewardsByRewardCode,
  mergeRewardCodeHydration,
  type Reward,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { RewardDetailsBridge } from './useChainOfferCatalogs'
import type {
  ChainOfferItem,
  ChainOfferTemplate,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

/** Args for the reward-detail hydration effect. */
interface RewardHydrationArgs {
  template: ChainOfferTemplate
  setValue: (updater: (prev: ChainOfferTemplate) => ChainOfferTemplate) => void
  rewardDetails: RewardDetailsBridge
}

/** Run the hydration dance once per loaded template id. */
export function useRewardHydration({ template, setValue, rewardDetails }: RewardHydrationArgs): void {
  const triggeredFor = useRef<string | null>(null)
  const mergedFor = useRef<string | null>(null)

  const loadedId = template.id
  const hydrationKey = loadedId === null ? '' : String(loadedId)
  const codesToFetch = collectRewardCodes(template)
  const codesJoined = codesToFetch.join(',')

  // Fire the fetch once per loaded template id when codes are present.
  useEffect(() => {
    if (loadedId === null) return
    if (codesToFetch.length === 0) return
    if (triggeredFor.current === hydrationKey) return
    triggeredFor.current = hydrationKey
    rewardDetails.loadForCodes(codesToFetch)
  }, [hydrationKey, codesJoined, loadedId, rewardDetails, codesToFetch])

  // Merge once when details arrive for the current load cycle.
  useEffect(() => {
    if (loadedId === null) return
    if (mergedFor.current === hydrationKey) return
    if (rewardDetails.data.length === 0) return
    mergedFor.current = hydrationKey
    setValue((prev) => mergeRewardDetails(prev, rewardDetails.data))
  }, [hydrationKey, rewardDetails.data, loadedId, setValue])
}

/** Collect every `rewardCode` referenced by FREE items in the template. */
export function collectRewardCodes(t: ChainOfferTemplate): string[] {
  const seen = new Set<string>()
  for (const it of t.items) {
    if (it.type !== 'FREE') continue
    for (const c of it.rewardCodes) seen.add(c)
  }
  return Array.from(seen)
}

/** Merge hydrated reward details into the template — move matched codes
 *  from `rewardCodes` into `draftRewards` on FREE items. Unmatched codes
 *  stay put. PURCHASE / MULTIPLE_PURCHASE items are untouched. */
export function mergeRewardDetails(t: ChainOfferTemplate, details: readonly Reward[]): ChainOfferTemplate {
  if (details.length === 0) return t
  const byCode = indexRewardsByRewardCode(details)
  if (byCode.size === 0) return t
  let changed = false
  const items = t.items.map((it) => {
    if (it.type !== 'FREE') return it
    const next = mergeIntoItem(it, byCode)
    if (next !== it) changed = true
    return next
  })
  return changed ? { ...t, items } : t
}

/** Merge hydrated reward atoms into a single FREE item, idempotently. */
function mergeIntoItem(item: ChainOfferItem, byCode: ReadonlyMap<string, Reward>): ChainOfferItem {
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
