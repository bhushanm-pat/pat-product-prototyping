/**
 * Questline Selectors (ID-Aware)
 *
 * Derived hooks for UI components that operate on specific questlines by ID.
 * Built using the shared createSelectorHooks factory with domain-specific transformations.
 */

import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { createSelectorHooks } from '@/app/simulator-shared'
import {
  EMPTY_ICON_INFO,
  EMPTY_VIEW_MODEL,
  buildQuestlineIconInfo,
  buildQuestlineViewModel,
  statusToAssetKey,
  type QuestlineIconInfo,
} from './questlineSelectorModel'
import { useQuestlineRegistry } from './useQuestlineRegistry'
import type { ActiveQuestline, QuestlineConfig, QuestlineViewModel, VisualStyle } from '@/app/questline-simulator/types'
import {
  getQuestlineDialogType,
  type QuestlineDialogType,
} from '@/app/questline-simulator/utils/getQuestlineDialogType'

export { statusToAssetKey }
export type { QuestlineIconInfo }

// =============================================================================
// FACTORY-GENERATED SELECTORS
// =============================================================================

const baseSelectors = createSelectorHooks<ActiveQuestline, QuestlineViewModel, QuestlineIconInfo>({
  useRegistry: useQuestlineRegistry,
  buildViewModel: buildQuestlineViewModel,
  emptyViewModel: EMPTY_VIEW_MODEL,
  buildIconInfo: buildQuestlineIconInfo,
  emptyIconInfo: EMPTY_ICON_INFO,
})

// =============================================================================
// RE-EXPORTED SELECTORS (with original names for backwards compatibility)
// =============================================================================

/**
 * Get a single questline by ID
 */
export function useQuestline(questlineId: string | null): ActiveQuestline | null {
  return baseSelectors.useItem(questlineId)
}

/**
 * Get all questline IDs
 */
export function useQuestlineIds(): string[] {
  return baseSelectors.useIds()
}

/**
 * Get all questlines as entries (id, questline pairs)
 */
export function useQuestlineEntries(): [string, ActiveQuestline][] {
  return baseSelectors.useEntries()
}

/**
 * Check if a questline exists
 */
export function useQuestlineExists(questlineId: string): boolean {
  return baseSelectors.useExists(questlineId)
}

/**
 * Get the count of questlines
 */
export function useQuestlineCount(): number {
  return baseSelectors.useCount()
}

/**
 * Get initialization flags
 */
export function useQuestlineInitFlags() {
  return baseSelectors.useInitFlags()
}

/**
 * Get ViewModel for a specific questline (full data for dialogs)
 */
export function useQuestlineViewModel(questlineId: string | null): QuestlineViewModel {
  return baseSelectors.useViewModel(questlineId)
}

/**
 * Get lightweight icon info for a specific questline
 */
export function useQuestlineIconInfo(questlineId: string | null): QuestlineIconInfo {
  return baseSelectors.useIconInfo(questlineId)
}

// =============================================================================
// ADDITIONAL SELECTORS (not covered by factory)
// =============================================================================

/**
 * Get all questlines as an array
 */
export function useAllQuestlines(): ActiveQuestline[] {
  const entries = baseSelectors.useEntries()
  return useMemo(() => entries.map(([, questline]) => questline), [entries])
}

/**
 * Get config for a specific questline (for editing)
 */
export function useQuestlineConfig(questlineId: string | null): QuestlineConfig | null {
  const questline = useQuestline(questlineId)
  return questline?.config ?? null
}

/**
 * Determine dialog type for a questline
 */
export function getDialogType(visualStyle: VisualStyle, questCount: number): QuestlineDialogType {
  return getQuestlineDialogType(visualStyle, questCount)
}

// =============================================================================
// ACTIONS
// =============================================================================

/**
 * Get store actions with stable references
 */
export function useQuestlineActions() {
  return useQuestlineRegistry(
    useShallow((state) => ({
      create: state.create,
      remove: state.remove,
      clear: state.clear,
      recordSpin: state.recordSpin,
      claimQuestReward: state.claimQuestReward,
      claimBonusReward: state.claimBonusReward,
      markInitialized: state.markInitialized,
      resetInitFlags: state.resetInitFlags,
      debug_expire: state.debug_expire,
      debug_completeQuest: state.debug_completeQuest,
      debug_resetProgress: state.debug_resetProgress,
    })),
  )
}
