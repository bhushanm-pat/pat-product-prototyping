/**
 * Auto-Init Offers Hook
 *
 * Automatically initializes the offer registries with preset offers
 * on first load. Respects user actions (if user cleared all, don't re-init).
 */

import { useEffect, useRef } from 'react'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { useRandomRewardRegistry, getDefaultConfigForTheme } from '@/app/randomreward-simulator'
import { syncInboxNotifications } from '@/app/stores/features/useInboxStore'
import {
  PRESET_IDS,
  SIMPLE_QUEST_CONFIG,
  QUESTLINE_CONFIG,
  SEQUENTIAL_SLIM_QUEST_CONFIG,
  FIGMA_QUEST_CONFIG,
  CHAIN_OFFER_CONFIG,
  FIGMA_CHAIN_OFFER_CONFIG,
  FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG,
} from '@/app/data/presets'
import {
  RANDOM_REWARD_PRESETS,
  computeInitPlan,
  createFullPresetInitPlan,
  planHasWork,
  type ChainOfferPresetId,
  type InitPlan,
  type InitSnapshot,
  type QuestlinePresetId,
} from '@/app/hooks/auto-init/autoInitOffersPlanner'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import type { ChainOfferConfig } from '@/app/chainoffer-simulator/types'
import type { QuestlineConfig } from '@/app/questline-simulator/types'

const QUESTLINE_PRESET_CONFIGS: Record<QuestlinePresetId, QuestlineConfig> = {
  [PRESET_IDS.simpleQuest]: SIMPLE_QUEST_CONFIG,
  [PRESET_IDS.questline]: QUESTLINE_CONFIG,
  [PRESET_IDS.sequentialSlimQuest]: SEQUENTIAL_SLIM_QUEST_CONFIG,
  [PRESET_IDS.figmaQuest]: FIGMA_QUEST_CONFIG,
}

const CHAIN_OFFER_PRESET_CONFIGS: Record<ChainOfferPresetId, ChainOfferConfig> = {
  [PRESET_IDS.chainOffer]: CHAIN_OFFER_CONFIG,
  [PRESET_IDS.figmaChainOffer]: FIGMA_CHAIN_OFFER_CONFIG,
  [PRESET_IDS.figmaChainOfferJackpota]: FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG,
}

function createInitSnapshot(params: {
  visibleIconCount: number
  chainHasInit: boolean
  chainUserCleared: boolean
  questHasInit: boolean
  questUserCleared: boolean
  randomRewardHasInit: boolean
  randomRewardUserCleared: boolean
}): InitSnapshot {
  const chainRegistry = useChainOfferRegistry.getState()
  const questRegistry = useQuestlineRegistry.getState()
  const randomRewardRegistry = useRandomRewardRegistry.getState()

  return {
    visibleIconCount: params.visibleIconCount,
    nowMs: Date.now(),
    chain: {
      hasInitialized: params.chainHasInit,
      userClearedAll: params.chainUserCleared,
      items: chainRegistry.items,
    },
    questline: {
      hasInitialized: params.questHasInit,
      userClearedAll: params.questUserCleared,
      items: questRegistry.items,
    },
    randomReward: {
      hasInitialized: params.randomRewardHasInit,
      userClearedAll: params.randomRewardUserCleared,
      items: randomRewardRegistry.items,
    },
  }
}

function initializeQuestlinePresets(plan: InitPlan): void {
  const questRegistry = useQuestlineRegistry.getState()

  for (const presetId of plan.questlinePresetIdsToCreate) {
    questRegistry.remove(presetId)
    questRegistry.create(presetId, QUESTLINE_PRESET_CONFIGS[presetId])
  }

  if (plan.questlineShouldMarkInitialized) {
    questRegistry.markInitialized()
  }
}

function initializeChainOfferPresets(plan: InitPlan): void {
  const chainRegistry = useChainOfferRegistry.getState()

  for (const presetId of plan.chainPresetIdsToCreate) {
    chainRegistry.remove(presetId)
    chainRegistry.create(presetId, CHAIN_OFFER_PRESET_CONFIGS[presetId])
  }

  if (plan.chainShouldMarkInitialized) {
    chainRegistry.markInitialized()
  }
}

function initializeRandomRewardPresets(plan: InitPlan): void {
  const randomRewardRegistry = useRandomRewardRegistry.getState()

  for (const preset of RANDOM_REWARD_PRESETS) {
    if (plan.randomRewardPresetIdsToCreate.includes(preset.id)) {
      randomRewardRegistry.remove(preset.id)
      randomRewardRegistry.create(preset.id, getDefaultConfigForTheme(preset.theme))
    }
  }

  if (plan.randomRewardShouldMarkInitialized) {
    randomRewardRegistry.markInitialized()
  }
}

function resetRegistriesForPresetInit(): void {
  const chainOfferRegistry = useChainOfferRegistry.getState()
  const questlineRegistry = useQuestlineRegistry.getState()
  const randomRewardRegistry = useRandomRewardRegistry.getState()

  chainOfferRegistry.clear()
  questlineRegistry.clear()
  randomRewardRegistry.clear()

  chainOfferRegistry.resetInitFlags()
  questlineRegistry.resetInitFlags()
  randomRewardRegistry.resetInitFlags()
}

function applyInitPlan(plan: InitPlan): void {
  if (plan.shouldResetRegistries) {
    resetRegistriesForPresetInit()
  }

  initializeQuestlinePresets(plan)
  initializeChainOfferPresets(plan)
  initializeRandomRewardPresets(plan)
  if (plan.questlinePresetIdsToCreate.length > 0 || plan.chainPresetIdsToCreate.length > 0) {
    syncInboxNotifications()
  }
}

/**
 * Hook that auto-initializes offers on first load.
 *
 * Behavior:
 * - On first load, creates missing or stale preset offers
 * - If 0 VISIBLE feature icons on initial page load, triggers full reinitialization
 *   regardless of userClearedAll flags (same as Reset menu behavior)
 * - Otherwise, if user has cleared all offers (userClearedAll = true), does NOT re-initialize
 * - Marks registries as initialized after creating presets
 * - Uses a ref to ensure we only run once per mount cycle (NOT on subsequent changes)
 */
export function useAutoInitOffers(): void {
  // Subscribe to specific state values to avoid stale closures
  const chainHasInit = useChainOfferRegistry((state) => state.hasInitialized)
  const chainUserCleared = useChainOfferRegistry((state) => state.userClearedAll)
  const questHasInit = useQuestlineRegistry((state) => state.hasInitialized)
  const questUserCleared = useQuestlineRegistry((state) => state.userClearedAll)
  const randomRewardHasInit = useRandomRewardRegistry((state) => state.hasInitialized)
  const randomRewardUserCleared = useRandomRewardRegistry((state) => state.userClearedAll)

  // Get VISIBLE icon count (accounts for expired/completed items being filtered out)
  const visibleIconSlots = useIconSlots()
  const visibleIconCount = visibleIconSlots.length

  // Ref must come AFTER zustand hooks to maintain consistent hook order
  const hasRunRef = useRef(false)

  useEffect(() => {
    // Skip if already run this mount cycle - this ensures we only check on initial page load,
    // NOT when icons disappear during normal app use
    if (hasRunRef.current) {
      return
    }

    // Mark as run FIRST to prevent any subsequent runs regardless of outcome
    hasRunRef.current = true

    const initPlan = computeInitPlan(
      createInitSnapshot({
        visibleIconCount,
        chainHasInit,
        chainUserCleared,
        questHasInit,
        questUserCleared,
        randomRewardHasInit,
        randomRewardUserCleared,
      }),
    )

    if (!planHasWork(initPlan)) {
      return
    }

    applyInitPlan(initPlan)
  }, [
    chainHasInit,
    chainUserCleared,
    questHasInit,
    questUserCleared,
    randomRewardHasInit,
    randomRewardUserCleared,
    visibleIconCount,
  ])
}

/**
 * Utility function to manually reinitialize all presets.
 * Clears existing offers and creates fresh presets.
 *
 * This is a pure function that directly accesses store state via .getState(),
 * making it safe to call from any context (not just within React components).
 */
export function reinitializePresets(): void {
  applyInitPlan(createFullPresetInitPlan(true))
}

/**
 * @deprecated Removed — use reinitializePresets() directly.
 */
