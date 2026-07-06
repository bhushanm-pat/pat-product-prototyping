/**
 * Pure helpers projecting `PuzzleLevel` rows into master-list metadata
 * (leading index, title, subtitle, error flag) consumed by
 * `<MasterDetailSection>`. Extracted from `LevelsSection.tsx` so the
 * section file exports only React components (satisfies
 * `react-refresh/only-export-components`) and the helpers are directly
 * testable without rendering.
 */

import type { ReactNode } from 'react'
import { leadingIndex } from '@/backoffice/retool/shared/editor'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { PuzzleLevel } from './types'
import type {
  LevelErrors,
  TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'

/** Build a stable React key for a level row that survives reordering and
 *  fresh inserts (codeless rows fall back to a synthetic `level-new-…`
 *  key composed from rank + index). */
export function levelKey(level: PuzzleLevel, index: number): string {
  if (level.code !== null && level.code.length > 0) return level.code
  return `level-new-${String(level.level)}-${String(index)}`
}

/** Count persisted reward codes plus locally-staged draft atoms. */
export function countRewards(level: PuzzleLevel): number {
  return level.rewardCodes.length + level.draftRewards.length
}

/** True when a level carries any non-empty validation message. */
export function levelHasError(errors: LevelErrors | undefined): boolean {
  if (errors === undefined) return false
  return hasPresentMessages(Object.values(errors))
}

/** Master-list metadata projection consumed by MasterDetailSection.renderRow. */
export interface LevelRowMeta {
  leading: ReactNode
  title: string
  subtitle: string
  trailing: ReactNode
  hasError: boolean
}

/** Project one level into a master-list row. */
export function renderLevelRow(level: PuzzleLevel, index: number, errors: TemplateErrors): LevelRowMeta {
  const rewards = countRewards(level)
  return {
    leading: leadingIndex(index),
    title: `Level ${String(level.level)}`,
    subtitle: `${String(rewards)} reward${rewards === 1 ? '' : 's'}`,
    trailing: `${String(level.size)}x${String(level.size)}`,
    hasError: levelHasError(errors.perLevel[index]),
  }
}
