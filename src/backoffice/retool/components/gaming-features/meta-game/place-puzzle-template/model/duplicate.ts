/**
 * Duplicate a loaded Place Puzzle template into create mode.
 *
 * Mirrors prod `MetaGameGetTemplateDuplicate.js`: template and level codes
 * are stripped, existing reward codes are cleared, and loaded reward atoms are
 * kept as drafts so phase A creates fresh reward rows before phase B save.
 */

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { PlacePuzzleTemplate, PuzzleLevel } from './types'

/** Return a create-mode copy of an existing template. */
export function duplicateTemplate(t: PlacePuzzleTemplate): PlacePuzzleTemplate {
  return {
    ...t,
    templateId: null,
    templateCode: null,
    instanceCount: 0,
    name: `${t.name} - copy ${String(Date.now())}`,
    levels: t.levels.map(duplicateLevel),
  }
}

/** Strip server ids and persisted reward refs for a fresh level insert. */
function duplicateLevel(level: PuzzleLevel): PuzzleLevel {
  return {
    ...level,
    code: null,
    rewardCodes: [],
    draftRewards: level.draftRewards.map(stripRewardCode),
  }
}

/** Clear persisted reward identity so save_reward_atoms creates a fresh atom. */
function stripRewardCode(r: Reward): Reward {
  return { ...r, rewardCode: null }
}
