// Pure helpers for the QuestlineTemplateEditor. Called from both the component
// render path and the save-payload build path.
//
// The save flow mirrors prod's two-phase pattern:
//   1) collectDraftAtoms(template) → flat list with stable slot identifiers
//   2) (Retool side) rewardAtomsSave returns a parallel list with rewardCodes
//   3) spliceRewardCodes(template, atomsWithCodes) → ready for the questline
//      save call as `{ questlineTemplate }`.

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { assertSavedAtomsMatchSlots, type SavedAtom } from '@/backoffice/retool/shared/retool'
import type { ActionTarget, Milestone, PlacementConfig, Quest, QuestlineTemplate } from './types'
import { EMPTY_FIGMA_IMAGES, EMPTY_MILESTONE, EMPTY_PLACEMENT, EMPTY_QUEST } from './types'
import { isSequentialType } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import { orderActionTargets, rebuildFigmaQuestImages } from './save'

export { buildSavePayload, orderActionTargets } from './save'
/** Legacy alias — same semantics as `orderActionTargets`. */
export const rerankActionTargets = orderActionTargets

// ── Two-phase save: atom collection + code splice ─────────────────────────

/** A staged reward atom paired with its slot in the questline template. */
export interface DraftAtomSlot {
  atom: Reward
  slotKind: 'quest' | 'milestone'
  slotIndex: number
  rewardIndex: number
}

/** Walk the template and emit every locally-staged reward atom along with
 *  a stable slot identifier so the rewardCodes can be spliced back in order
 *  after the rewardAtomsSave call returns. */
export function collectDraftAtoms(t: QuestlineTemplate): DraftAtomSlot[] {
  const out: DraftAtomSlot[] = []
  t.quests.forEach((q, qi) => {
    q.draftRewards.forEach((atom, ri) => {
      out.push({ atom, slotKind: 'quest', slotIndex: qi, rewardIndex: ri })
    })
  })
  t.milestones.forEach((m, mi) => {
    m.draftRewards.forEach((atom, ri) => {
      out.push({ atom, slotKind: 'milestone', slotIndex: mi, rewardIndex: ri })
    })
  })
  return out
}

export type { SavedAtom }

/** Splice `rewardCodes` from the parallel atom-save response back into each
 *  quest/milestone. The two-phase save handler calls this after step 1. */
export function spliceRewardCodes(
  t: QuestlineTemplate,
  slots: readonly DraftAtomSlot[],
  saved: readonly SavedAtom[],
): QuestlineTemplate {
  assertSavedAtomsMatchSlots(slots, saved)
  // Group new reward codes by slot.
  const byQuest = new Map<number, string[]>()
  const byMilestone = new Map<number, string[]>()
  slots.forEach((s, i) => {
    const savedAtom = saved[i]
    if (savedAtom === undefined) return
    const code = savedAtom.rewardCode
    const target = s.slotKind === 'quest' ? byQuest : byMilestone
    const arr = target.get(s.slotIndex) ?? []
    arr.push(code)
    target.set(s.slotIndex, arr)
  })

  return {
    ...t,
    quests: t.quests.map((q, i) => {
      const newCodes = byQuest.get(i) ?? []
      if (newCodes.length === 0) return q
      return {
        ...q,
        rewardCodes: [...q.rewardCodes, ...newCodes],
        draftRewards: [],
      }
    }),
    milestones: t.milestones.map((m, i) => {
      const newCodes = byMilestone.get(i) ?? []
      if (newCodes.length === 0) return m
      return {
        ...m,
        rewardCodes: [...m.rewardCodes, ...newCodes],
        draftRewards: [],
      }
    }),
  }
}

// ── Save-payload construction ────────────────────────────────────────────
//
// The wire serializer lives in ./save.ts (re-exported above). This file
// keeps only the internal normalizer used by component render code + tests.

/** Normalize a template in-place (strict `QuestlineTemplate` shape): re-rank
 *  quests 0..N-1, order action targets, align figmaImages.questImages with
 *  current quest names, drop UI-only draftRewards, and apply type-branch
 *  rules (sequential sets optInRequired=false, non-sequential clears
 *  initialUnlockedCount, non-timeLimited clears availableFrom/To). */
export function normalizeTemplate(t: QuestlineTemplate): QuestlineTemplate {
  const isSeq = isSequentialType(t.questlineType)
  const isFigma = t.detailView.type === 'FIGMA_SIMPLE_LIST'
  return {
    ...t,
    initialUnlockedCount: isSeq ? t.initialUnlockedCount : null,
    optInRequired: isSeq ? false : t.optInRequired,
    availableFrom: t.timeLimited ? t.availableFrom : null,
    availableTo: t.timeLimited ? t.availableTo : null,
    detailView: {
      ...t.detailView,
      figmaImages: isFigma ? rebuildFigmaQuestImages(t.detailView.figmaImages ?? EMPTY_FIGMA_IMAGES, t.quests) : null,
    },
    quests: t.quests.map((q, i) => ({
      ...q,
      ranking: i,
      draftRewards: [],
      actionTargets: orderActionTargets(q.actionTargets),
    })),
    milestones: t.milestones.map((m) => ({ ...m, draftRewards: [] })),
  }
}

// ── Quest list mutators ───────────────────────────────────────────────────

/** Add a new blank quest at the end of the list. */
export function addQuest(t: QuestlineTemplate): QuestlineTemplate {
  return {
    ...t,
    quests: [...t.quests, { ...EMPTY_QUEST, ranking: t.quests.length }],
  }
}

/** Remove a quest by index. */
export function removeQuestAt(t: QuestlineTemplate, index: number): QuestlineTemplate {
  const next = t.quests.filter((_, i) => i !== index).map((q, i) => ({ ...q, ranking: i }))
  return { ...t, quests: next }
}

/** Update a quest in place. */
export function updateQuestAt(t: QuestlineTemplate, index: number, patch: Partial<Quest>): QuestlineTemplate {
  return {
    ...t,
    quests: t.quests.map((q, i) => (i === index ? { ...q, ...patch } : q)),
  }
}

/** Reorder a quest within the list (from → to). */
export function moveQuest(t: QuestlineTemplate, from: number, to: number): QuestlineTemplate {
  if (from === to || from < 0 || to < 0) return t
  if (from >= t.quests.length || to >= t.quests.length) return t
  const arr = t.quests.slice()
  const [item] = arr.splice(from, 1)
  if (item === undefined) return t
  arr.splice(to, 0, item)
  return { ...t, quests: arr.map((q, i) => ({ ...q, ranking: i })) }
}

// ── Milestone list mutators ───────────────────────────────────────────────

/** Add a new blank milestone. */
export function addMilestone(t: QuestlineTemplate): QuestlineTemplate {
  return { ...t, milestones: [...t.milestones, { ...EMPTY_MILESTONE }] }
}

/** Remove a milestone by index. */
export function removeMilestoneAt(t: QuestlineTemplate, index: number): QuestlineTemplate {
  return { ...t, milestones: t.milestones.filter((_, i) => i !== index) }
}

/** Update a milestone in place. */
export function updateMilestoneAt(t: QuestlineTemplate, index: number, patch: Partial<Milestone>): QuestlineTemplate {
  return {
    ...t,
    milestones: t.milestones.map((m, i) => (i === index ? { ...m, ...patch } : m)),
  }
}

// ── Placement list mutators ───────────────────────────────────────────────

/** Add a new blank placement at the end of the list. */
export function addPlacement(t: QuestlineTemplate): QuestlineTemplate {
  return { ...t, placements: [...t.placements, { ...EMPTY_PLACEMENT }] }
}

/** Remove a placement by index. */
export function removePlacementAt(t: QuestlineTemplate, index: number): QuestlineTemplate {
  return { ...t, placements: t.placements.filter((_, i) => i !== index) }
}

/** Update a placement in place. */
export function updatePlacementAt(
  t: QuestlineTemplate,
  index: number,
  patch: Partial<PlacementConfig>,
): QuestlineTemplate {
  return {
    ...t,
    placements: t.placements.map((p, i) => (i === index ? { ...p, ...patch } : p)),
  }
}

// ── Action-target mutators ────────────────────────────────────────────────

/** Add an action target to a specific quest. */
export function addActionTarget(t: QuestlineTemplate, questIndex: number, target: ActionTarget): QuestlineTemplate {
  const quest = t.quests[questIndex]
  if (quest === undefined) return t
  return updateQuestAt(t, questIndex, {
    actionTargets: [...quest.actionTargets, target],
  })
}

/** Remove an action target from a specific quest. */
export function removeActionTargetAt(t: QuestlineTemplate, questIndex: number, targetIndex: number): QuestlineTemplate {
  const q = t.quests[questIndex]
  if (q === undefined) return t
  return updateQuestAt(t, questIndex, {
    actionTargets: q.actionTargets.filter((_, i) => i !== targetIndex),
  })
}

/** Update an action target inside a specific quest. */
export function updateActionTargetAt(
  t: QuestlineTemplate,
  questIndex: number,
  targetIndex: number,
  next: ActionTarget,
): QuestlineTemplate {
  const q = t.quests[questIndex]
  if (q === undefined) return t
  return updateQuestAt(t, questIndex, {
    actionTargets: q.actionTargets.map((at, i) => (i === targetIndex ? next : at)),
  })
}

// ── Draft-reward mutators (UI-only state for two-phase save) ──────────────

/** Replace a quest's draft-reward list. */
export function setQuestDraftRewards(
  t: QuestlineTemplate,
  questIndex: number,
  rewards: readonly Reward[],
): QuestlineTemplate {
  return updateQuestAt(t, questIndex, { draftRewards: [...rewards] })
}

/** Replace a milestone's draft-reward list. */
export function setMilestoneDraftRewards(
  t: QuestlineTemplate,
  milestoneIndex: number,
  rewards: readonly Reward[],
): QuestlineTemplate {
  return updateMilestoneAt(t, milestoneIndex, { draftRewards: [...rewards] })
}

/** Drop a single rewardCode (by index) from a quest's persisted reward set. */
export function removeQuestRewardCodeAt(
  t: QuestlineTemplate,
  questIndex: number,
  rewardIndex: number,
): QuestlineTemplate {
  const quest = t.quests[questIndex]
  if (quest === undefined) return t
  return updateQuestAt(t, questIndex, {
    rewardCodes: quest.rewardCodes.filter((_, i) => i !== rewardIndex),
  })
}

/** Drop a single rewardCode (by index) from a milestone's persisted set. */
export function removeMilestoneRewardCodeAt(
  t: QuestlineTemplate,
  milestoneIndex: number,
  rewardIndex: number,
): QuestlineTemplate {
  const milestone = t.milestones[milestoneIndex]
  if (milestone === undefined) return t
  return updateMilestoneAt(t, milestoneIndex, {
    rewardCodes: milestone.rewardCodes.filter((_, i) => i !== rewardIndex),
  })
}

// ── Figma image mutators ──────────────────────────────────────────────────

/** Toggle the figma image block on/off based on detail-view type. */
export function ensureFigmaImagesAligned(t: QuestlineTemplate): QuestlineTemplate {
  if (t.detailView.type === 'FIGMA_SIMPLE_LIST') {
    if (t.detailView.figmaImages !== null) return t
    return {
      ...t,
      detailView: { ...t.detailView, figmaImages: { ...EMPTY_FIGMA_IMAGES } },
    }
  }
  if (t.detailView.figmaImages === null) return t
  return { ...t, detailView: { ...t.detailView, figmaImages: null } }
}

/** Clear detail-view fields hidden by the current type/questline type. */
export function stripHiddenDetailViewFields(t: QuestlineTemplate): QuestlineTemplate {
  const isSeq = isSequentialType(t.questlineType)
  const detailView = {
    ...t.detailView,
    theme: t.detailView.type === 'FIGMA_SIMPLE_LIST' ? null : t.detailView.theme,
    completedHeaderUrl: isSeq ? t.detailView.completedHeaderUrl : null,
    linkBackToSelectedQuestlineTemplateCode: isSeq ? t.detailView.linkBackToSelectedQuestlineTemplateCode : null,
  }
  return { ...t, detailView }
}
