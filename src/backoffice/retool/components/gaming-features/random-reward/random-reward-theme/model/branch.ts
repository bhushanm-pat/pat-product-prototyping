/**
 * Branch discriminator for the Random Reward Theme editor.
 *
 * A theme's configuration surface depends on which mini-game-type was picked:
 *
 *   - `figma-wheel` — the legacy wheel layout (13 image slots + theme JSON).
 *   - `details`     — the schema-driven layout (images, sounds, colors,
 *                     animation, other).
 *   - `hidden`      — prod reserves `mini_game_wheel_v1` for platform control
 *                     and hides the configurator entirely.
 *   - `none`        — no mini-game picked yet (fresh create mode) or the
 *                     picked feature-key is not in the catalog.
 *
 * Routing off an explicit discriminator keeps the tab components from
 * re-querying the validation error bag to decide what to render, which is a
 * pattern smell and was the first scar the refactor fixed.
 */

import type { MiniGameType, RandomRewardTheme } from './types'
import { HIDDEN_MINI_GAME_FEATURE_KEY } from './types'

/** Discriminator for which configuration surface the theme needs. */
export type ThemeBranchKind = 'figma-wheel' | 'details' | 'hidden' | 'none'

/**
 * Compute the active branch for the current theme + catalog state. Pure —
 * safe to call from render. Callers pass the current `miniGames` catalog so
 * a theme referencing an unknown feature-key falls back to `none`.
 */
export function activeBranch(theme: RandomRewardTheme, miniGames: readonly MiniGameType[]): ThemeBranchKind {
  if (theme.miniGameTypeFeatureKey === HIDDEN_MINI_GAME_FEATURE_KEY) {
    return 'hidden'
  }
  if (theme.miniGameTypeFeatureKey.length === 0) return 'none'
  const match = miniGames.find((m) => m.featureKey === theme.miniGameTypeFeatureKey)
  if (match === undefined) return 'none'
  return match.usesFigmaWheel ? 'figma-wheel' : 'details'
}

/** True when the branch carries an editable configuration surface. */
export function isEditableBranch(kind: ThemeBranchKind): boolean {
  return kind === 'figma-wheel' || kind === 'details'
}
