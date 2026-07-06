/**
 * Pure helpers for the Random Reward Theme editor.
 *
 * Branch-switching, kebabisation, immutable patchers, and the prod-style
 * clone-current patch. Kept free of React so every helper is unit-testable without
 * rendering. The generic string-map helpers live in `@/backoffice/retool/shared/ui`
 * (`mapUpsert` / `mapRemove` / `mapRename`) — this module never redeclares
 * them.
 */

import { EMPTY_FIGMA_WHEEL, type FigmaWheelInfo, type MiniGameType, type RandomRewardTheme } from './types'

/** Find the catalog row for `featureKey`, or undefined if absent. */
export function findMiniGame(key: string, catalog: readonly MiniGameType[]): MiniGameType | undefined {
  return catalog.find((c) => c.featureKey === key)
}

/**
 * Return a patch that switches the theme's configuration branch based on
 * the picked mini-game. Preserves any already-populated branch data when
 * the user re-picks the same mini-game type.
 */
export function switchBranchPatch(
  theme: RandomRewardTheme,
  nextKey: string,
  catalog: readonly MiniGameType[],
): Partial<RandomRewardTheme> {
  const match = findMiniGame(nextKey, catalog)
  if (match === undefined) {
    return {
      miniGameTypeFeatureKey: nextKey,
      figmaWheelInfo: null,
      detailsJson: '',
    }
  }
  if (match.usesFigmaWheel) {
    return {
      miniGameTypeFeatureKey: nextKey,
      detailsJson: '',
      figmaWheelInfo: theme.figmaWheelInfo ?? { ...EMPTY_FIGMA_WHEEL },
    }
  }
  return {
    miniGameTypeFeatureKey: nextKey,
    figmaWheelInfo: null,
    detailsJson: theme.detailsJson,
  }
}

/** Immutable patcher for a single `figmaWheelInfo` leaf. */
export function patchFigmaWheel(wheel: FigmaWheelInfo | null, partial: Partial<FigmaWheelInfo>): FigmaWheelInfo {
  const base = wheel ?? EMPTY_FIGMA_WHEEL
  return { ...base, ...partial }
}

/**
 * Convert a free-form human name into a feature-key. Mirrors prod's logic:
 *   name.trim().toLowerCase().replaceAll(/\s+/g, '-')
 * (see `RRThemeConfiguratorName` change handler in
 * RandomRewardsThemesConfiguratorContainer.rsx).
 */
export function kebabizeFeatureKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/\s+/g, '-')
}

/** Build prod-style "Clone" patch for the current form. */
export function buildCurrentClonePatch(theme: RandomRewardTheme): Partial<RandomRewardTheme> {
  return {
    id: null,
    code: null,
    name: `${theme.name} Copy`,
    featureKey: `${theme.featureKey}-copy`,
  }
}
