/**
 * Helpers for the Place-Puzzle Template editor:
 *   • collectDraftAtoms — gathers every draft reward across all levels
 *     for Phase A of the two-phase save chain.
 *   • buildSavePayload — projects the editor template to the wire shape
 *     consumed by the placePuzzleTemplatesSave RPC.
 *   • flattenRandomRewardsArray — mirrors prod
 *     {Create,Update}MetaGamesTemplate.js:1-12 (collapses
 *     `random_rewards_array` blocks before save).
 */

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { PlacePuzzleTemplate, PuzzleLevel, SaveLevel, SavePlacePuzzleTemplate } from './types'
import { serializeActionTargets } from './actionTargets'

/** Where one draft atom lives so the save handler can splice the
 *  generated rewardCode back into the right `level.rewardCodes[]` slot. */
export interface AtomSlot {
  levelIndex: number
  rewardIndex: number
  atom: Reward
}

export interface RandomRewardsArrayBlock {
  type: 'random_rewards_array'
  result: readonly Reward[]
}

/** True when a reward payload is the legacy random-rewards array wrapper. */
export function isRandomRewardsArrayBlock(value: Reward | RandomRewardsArrayBlock): value is RandomRewardsArrayBlock {
  return value.type === 'random_rewards_array' && Array.isArray(value.result)
}

/** Walk every level and flatten draft rewards. Mirrors prod retool's
 *  flattenRandomRewardsArray helper (CreateMetaGamesTemplate.js:1-12). */
export function collectDraftAtoms(t: PlacePuzzleTemplate): AtomSlot[] {
  const out: AtomSlot[] = []
  t.levels.forEach((level, levelIndex) => {
    const flattened = flattenRandomRewardsArray(level.draftRewards)
    flattened.forEach((atom, rewardIndex) => {
      out.push({ levelIndex, rewardIndex, atom })
    })
  })
  return out
}

/** Flatten any `random_rewards_array` blocks inside the reward list,
 *  mirroring prod retool's `flattenRandomRewardsArray` helper. */
export function flattenRandomRewardsArray(rewards: readonly (Reward | RandomRewardsArrayBlock)[]): Reward[] {
  const result: Reward[] = []
  for (const r of rewards) {
    if (isRandomRewardsArrayBlock(r)) {
      result.push(...r.result)
    } else {
      result.push(r)
    }
  }
  return result
}

/** Build the wire payload sent to placePuzzleTemplatesSave. The Phase B
 *  save handler splices the generated rewardCodes from Phase A into
 *  each `level.rewardCodes[]` slot before invoking this RPC. */
export function buildSavePayload(t: PlacePuzzleTemplate): SavePlacePuzzleTemplate {
  const out: SavePlacePuzzleTemplate = {
    name: t.name,
    active: t.active,
    homePageIcon: t.homePageIcon,
    expirationDurationMs: Math.round(t.expiresAfterHours * 3600000),
    infoHeaderImage: t.infoHeaderImage,
    infoDescription: t.infoDescription,
    wonImage: t.wonImage,
    getMorePiecesImage: t.getMorePiecesImage,
    progressUnitIcon: t.progressUnitIcon,
    progressUnitName: t.progressUnitName,
    levels: t.levels.map((level, idx) => serializeLevel(level, idx, t.useCommonBackground)),
    actionTargets: serializeActionTargets(t.actionTargets),
  }
  if (t.templateCode !== null && t.templateCode.length > 0) {
    out.templateCode = t.templateCode
  }
  if (t.useCommonBackground && t.commonBackgroundImage.length > 0) {
    out.commonBackgroundImage = t.commonBackgroundImage
  }
  return out
}

/** Project one level to the wire shape (UI 1-based level → 0-based rank). */
function serializeLevel(level: PuzzleLevel, idx: number, useCommonBackground: boolean): SaveLevel {
  const out: SaveLevel = {
    rank: idx,
    name: level.name.length > 0 ? level.name : `Level ${idx + 1}`,
    titleImage: level.titleImage,
    backgroundImage: useCommonBackground ? null : level.backgroundImage,
    puzzleImage: level.puzzleImage,
    progressIconActive: level.progressIconActive,
    progressIconClaimed: level.progressIconClaimed,
    puzzleSize: level.size,
    rewardCodes: level.rewardCodes.slice(),
  }
  if (level.code !== null && level.code.length > 0) out.code = level.code
  return out
}

/** Renumber every level so `level` matches array position (1..N). */
export function renumberLevels(levels: readonly PuzzleLevel[]): PuzzleLevel[] {
  return levels.map((level, idx) => ({ ...level, level: idx + 1 }))
}
