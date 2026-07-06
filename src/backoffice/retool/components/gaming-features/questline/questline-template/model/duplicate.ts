// Duplicate helpers — prod-parity implementations of
// QLTemplateDuplicateQuest.js and QLTemplateGetTemplateDuplicate.js.
//
// Both are pure functions consumed by the editor's handlers layer. They
// operate on the hydrated React `QuestlineTemplate` shape — existing
// rewards are expected to live in `quest.draftRewards` / `milestone.draftRewards`
// after the load-time hydration pass (see retoolBridge.ts + load merge).

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { FigmaQuestImages, Milestone, PlacementConfig, Quest, QuestlineTemplate } from './types'
import { isSequentialType } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

// ── Duplicate quest ──────────────────────────────────────────────────────

/** Duplicate the quest at index `srcIndex`, appending the copy to the END
 *  of the quest list. Mirrors prod QLTemplateDuplicateQuest.js:
 *   • generates a unique `<name>_copy`/`_copy2`/`_copy3`... name
 *   • clears `id`, `rewardCodes`, `randomRewardCodes` (fresh row on save)
 *   • preserves `draftRewards` — existing rewards are shared with the source
 *     (their rewardCodes echo through save_reward_atoms). This matches prod's
 *     `clone.rewardDetails = _.cloneDeep(src.rewardDetails)` pattern at
 *     QLTemplateDuplicateQuest.js:66-67.
 *   • re-ranks every quest 0..N-1
 *   • when detailView is FIGMA_SIMPLE_LIST AND the source has a questImages
 *     entry keyed by its name, clones it and re-keys by the new name. */
export function duplicateQuestAt(t: QuestlineTemplate, srcIndex: number): QuestlineTemplate {
  const src = t.quests[srcIndex]
  if (src === undefined) return t

  const existingNames = new Set(t.quests.map((q) => q.name))
  const newName = uniqueCopyName(src.name, existingNames)

  const copy: Quest = {
    ...src,
    id: null,
    name: newName,
    rewardCodes: [],
    randomRewardCodes: [],
    draftRewards: src.draftRewards.map((r) => ({ ...r })),
  }

  const quests = [...t.quests, copy].map((q, i) => ({ ...q, ranking: i }))

  const dv = t.detailView
  if (dv.type !== 'FIGMA_SIMPLE_LIST' || dv.figmaImages === null) {
    return { ...t, quests }
  }
  const srcImage = dv.figmaImages.questImages.find((img) => img.questKey === src.name)
  if (srcImage === undefined) {
    return { ...t, quests }
  }
  const clonedImage: FigmaQuestImages = { ...srcImage, questKey: newName }
  return {
    ...t,
    quests,
    detailView: {
      ...dv,
      figmaImages: {
        ...dv.figmaImages,
        questImages: [...dv.figmaImages.questImages, clonedImage],
      },
    },
  }
}

/** Find a unique `<base>_copy` / `<base>_copy2` / … name that doesn't
 *  collide with `existing`. Mirrors prod's loop at QLTemplateDuplicateQuest.js:43-46. */
function uniqueCopyName(base: string, existing: Set<string>): string {
  const trimmed = base.trim()
  const seed = trimmed.length > 0 ? trimmed : 'Quest'
  const candidateBase = `${seed}_copy`
  if (!existing.has(candidateBase)) return candidateBase
  let n = 2
  while (existing.has(`${candidateBase}${String(n)}`)) n += 1
  return `${candidateBase}${String(n)}`
}

// ── Duplicate template ───────────────────────────────────────────────────

/** Duplicate the entire template as a create-mode copy. Mirrors prod
 *  QLTemplateGetTemplateDuplicate.js line-for-line:
 *   • clears `templateId`, `templateCode` (forces insert on save)
 *   • renames `<name> - copy <ms>` for uniqueness
 *   • strips placement `id` fields; drops empty placement URLs
 *   • drops empty-string detailView URLs; drops `termUrl` when blank
 *   • moves each quest's `draftRewards` (hydrated existing rewards) through
 *     a `rewardCode`-strip so save_reward_atoms creates FRESH rewards rather
 *     than echoing the source rewards. Same for milestones. This matches
 *     prod `createFreshRewardCodes` at lines 30-44.
 *   • drops quest/milestone `id` fields
 *   • sequential types drop `optInRequired`; others drop `initialUnlockedCount`
 *   • `timeLimited=false` drops availableFrom/availableTo (matches base transformer) */
export function duplicateTemplate(t: QuestlineTemplate): QuestlineTemplate {
  const ms = Date.now()
  const name = `${t.name} - copy ${String(ms)}`
  const isSeq = isSequentialType(t.questlineType)

  return {
    ...t,
    templateId: null,
    templateCode: null,
    name,
    initialUnlockedCount: isSeq ? t.initialUnlockedCount : null,
    optInRequired: isSeq ? false : t.optInRequired,
    availableFrom: t.timeLimited ? t.availableFrom : null,
    availableTo: t.timeLimited ? t.availableTo : null,
    termUrl: t.termUrl === null || t.termUrl.length === 0 ? null : t.termUrl,
    detailView: {
      ...t.detailView,
      listHeaderImageUrlUserLost:
        t.detailView.listHeaderImageUrlUserLost === null || t.detailView.listHeaderImageUrlUserLost.length === 0
          ? null
          : t.detailView.listHeaderImageUrlUserLost,
      completedHeaderUrl:
        t.detailView.completedHeaderUrl === null || t.detailView.completedHeaderUrl.length === 0
          ? null
          : t.detailView.completedHeaderUrl,
    },
    placements: t.placements.map(duplicatePlacement),
    quests: t.quests.map((q, i) => duplicateQuestForTemplate(q, i)),
    milestones: t.milestones.map(duplicateMilestoneForTemplate),
  }
}

/** Strip the placement id and blank out empty URLs for a fresh insert. */
function duplicatePlacement(p: PlacementConfig): PlacementConfig {
  return {
    ...p,
    id: null,
    url1: p.url1 === null || p.url1.length === 0 ? null : p.url1,
    url2: p.url2 === null || p.url2.length === 0 ? null : p.url2,
  }
}

/** Duplicate a quest for template-clone: strip ids and existing rewardCodes. */
function duplicateQuestForTemplate(q: Quest, ranking: number): Quest {
  return {
    ...q,
    id: null,
    ranking,
    rewardCodes: [],
    randomRewardCodes: [],
    draftRewards: q.draftRewards.map(stripRewardCode),
  }
}

/** Duplicate a milestone for template-clone: strip id and existing rewardCodes. */
function duplicateMilestoneForTemplate(m: Milestone): Milestone {
  return {
    ...m,
    id: null,
    rewardCodes: [],
    randomRewardCodes: [],
    draftRewards: m.draftRewards.map(stripRewardCode),
  }
}

/** Return a copy of the reward with its rewardCode cleared so the two-phase
 *  atom save creates a fresh reward row instead of echoing the source. */
function stripRewardCode(r: Reward): Reward {
  return { ...r, rewardCode: null }
}
