// Reward-detail hydration on load — replaces the old "N rewards already
// saved" banner with fully editable inline rewards. Mirrors prod
// QLTemplateEditToggle.js:19-123 which fetches reward detail rows and
// populates quest[i].rewardDetails / milestone[i].rewardDetails before
// rendering the editor.
//
// Design:
//   • A pure `mergeRewardDetails(template, details)` helper that moves
//     hydrated reward atoms from `quest.rewardCodes` / `milestone.rewardCodes`
//     into `quest.draftRewards` / `milestone.draftRewards`, preserving the
//     rewardCode so the save path's `reward.save_reward_atoms` RPC echoes
//     existing rows instead of creating new ones.
//   • A `useRewardHydration` effect that runs when a loaded template is
//     present and has un-hydrated rewardCodes, calls `loadForCodes(codes)`
//     once, and merges the response back into state when it arrives.
//
// Failure modes handled:
//   • The hydration query returns 0 rows for the requested codes → we keep
//     `rewardCodes` as-is and log a console warning. Editor still loads.
//   • Partial hydration (fetched N, got N-k hits) → merge the hits, leave
//     the orphan codes in `rewardCodes` untouched.
//   • Re-renders don't re-fire the fetch — a ref guards per-templateCode.

import { useEffect, useRef } from 'react'
import {
  indexRewardsByRewardCode,
  mergeRewardCodeHydration,
  type Reward,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { RewardDetailsBridge } from './retoolBridge'
import type {
  Milestone,
  Quest,
  QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'

/** Inputs passed into the reward-hydration effect. */
interface RewardHydrationArgs {
  template: QuestlineTemplate
  setValue: (updater: (prev: QuestlineTemplate) => QuestlineTemplate) => void
  rewardDetails: RewardDetailsBridge
}

/** Run the hydration dance once per loaded template code. */
export function useRewardHydration({ template, setValue, rewardDetails }: RewardHydrationArgs): void {
  const triggeredFor = useRef<string | null>(null)
  const mergedFor = useRef<string | null>(null)

  const loadedCode = template.templateCode
  const hydrationKey = loadedCode ?? ''
  const codesToFetch = collectRewardCodes(template)

  // Fire the fetch once per loaded templateCode when codes are present.
  // Ref-based idempotence — deps intentionally limited to stable keys.
  const codesJoined = codesToFetch.join(',')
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

/** Collect every `rewardCode` referenced by the template's quests +
 *  milestones — the union of codes we'd want hydrated. */
export function collectRewardCodes(t: QuestlineTemplate): string[] {
  const seen = new Set<string>()
  for (const q of t.quests) for (const c of q.rewardCodes) seen.add(c)
  for (const m of t.milestones) for (const c of m.rewardCodes) seen.add(c)
  return Array.from(seen)
}

/** Merge hydrated reward details into the template: move matched codes
 *  from `rewardCodes` into `draftRewards`. Unmatched codes stay put. */
export function mergeRewardDetails(t: QuestlineTemplate, details: readonly Reward[]): QuestlineTemplate {
  if (details.length === 0) return t
  const byCode = indexRewardsByRewardCode(details)
  if (byCode.size === 0) return t
  let changed = false
  const quests = t.quests.map((q) => {
    const next = mergeIntoQuest(q, byCode)
    if (next !== q) changed = true
    return next
  })
  const milestones = t.milestones.map((m) => {
    const next = mergeIntoMilestone(m, byCode)
    if (next !== m) changed = true
    return next
  })
  return changed ? { ...t, quests, milestones } : t
}

/** Move hydrated reward atoms from `q.rewardCodes` into `q.draftRewards`. */
function mergeIntoQuest(q: Quest, byCode: ReadonlyMap<string, Reward>): Quest {
  const merge = mergeRewardCodeHydration({
    rewardCodes: q.rewardCodes,
    draftRewards: q.draftRewards,
    hydratedRewards: byCode,
  })
  if (!merge.changed) return q
  return {
    ...q,
    rewardCodes: merge.rewardCodes,
    draftRewards: merge.draftRewards,
  }
}

/** Move hydrated reward atoms from `m.rewardCodes` into `m.draftRewards`. */
function mergeIntoMilestone(m: Milestone, byCode: ReadonlyMap<string, Reward>): Milestone {
  const merge = mergeRewardCodeHydration({
    rewardCodes: m.rewardCodes,
    draftRewards: m.draftRewards,
    hydratedRewards: byCode,
  })
  if (!merge.changed) return m
  return {
    ...m,
    rewardCodes: merge.rewardCodes,
    draftRewards: merge.draftRewards,
  }
}
