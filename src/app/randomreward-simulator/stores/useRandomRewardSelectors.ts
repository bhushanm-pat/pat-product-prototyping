/**
 * Random Reward Selector Hooks
 *
 * Pre-composed selector hooks for the random reward registry.
 * Built using the shared createSelectorHooks factory with domain-specific transformations.
 */

import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { createSelectorHooks, useSelectorClock } from '@/app/simulator-shared'
import { useRandomRewardRegistry } from './useRandomRewardRegistry'
import type {
  ActiveRandomReward,
  RandomRewardViewModel,
  PrizeViewModel,
  RandomRewardTheme,
  GeneratedPrize,
} from '../types'
import { getIconUrls } from '../constants'

function createPrizeViewModel(prize: GeneratedPrize, isWon: boolean): PrizeViewModel {
  return {
    type: prize.type,
    label: prize.label,
    iconUrl: prize.iconUrl,
    amount: prize.amount,
    freeSpinsCount: prize.freeSpinsCount,
    discount: prize.discount,
    isWon,
  }
}

function createPrizeViewModels(prizes: readonly GeneratedPrize[], wonPrizeIndex: number | undefined): PrizeViewModel[] {
  return prizes.map((prize, index) => createPrizeViewModel(prize, wonPrizeIndex === index))
}

// =============================================================================
// ICON INFO TYPE
// =============================================================================

/**
 * Lightweight info for icon rendering
 */
export interface RandomRewardIconInfo {
  /** Whether the reward exists */
  isActive: boolean
  /** Timer countdown target */
  expiresAt: number
  /** Whether the reward is expired */
  isExpired: boolean
  /** Whether the reward has been claimed */
  isClaimed: boolean
}

// =============================================================================
// VIEWMODEL BUILDERS
// =============================================================================

const EMPTY_VIEW_MODEL: RandomRewardViewModel = {
  isActive: false,
  isExpired: false,
  isClaimed: false,
  expiresAt: 0,
  theme: 'default',
  name: '',
  description: '',
  prizes: [],
  iconClosedUrl: '',
  iconOpenUrl: '',
  showSpinAnimation: false,
}

const EMPTY_ICON_INFO: RandomRewardIconInfo = {
  isActive: false,
  expiresAt: 0,
  isExpired: false,
  isClaimed: false,
}

/**
 * Builds a RandomRewardViewModel from an ActiveRandomReward
 */
function buildRandomRewardViewModel(reward: ActiveRandomReward | null, now: number): RandomRewardViewModel {
  if (!reward) {
    return EMPTY_VIEW_MODEL
  }

  const isExpired = now > reward.expiresAt
  const isClaimed = reward.status === 'claimed'
  const iconUrls = getIconUrls()

  const prizes = createPrizeViewModels(reward.prizes, reward.wonPrizeIndex)

  return {
    isActive: !isExpired,
    isExpired,
    isClaimed,
    expiresAt: reward.expiresAt,
    theme: reward.config.theme,
    name: reward.config.name,
    description: reward.config.description ?? '',
    prizes,
    wonPrize: reward.wonPrize ? createPrizeViewModel(reward.wonPrize, true) : undefined,
    iconClosedUrl: reward.config.iconClosedUrl ?? iconUrls.closedLarge,
    iconOpenUrl: reward.config.iconOpenUrl ?? iconUrls.openLarge,
    showSpinAnimation: reward.config.showSpinAnimation ?? false,
  }
}

/**
 * Builds a RandomRewardIconInfo from an ActiveRandomReward
 */
function buildRandomRewardIconInfo(reward: ActiveRandomReward | null, now: number): RandomRewardIconInfo {
  if (!reward) {
    return EMPTY_ICON_INFO
  }

  const isExpired = now > reward.expiresAt
  const isClaimed = reward.status === 'claimed'

  return {
    isActive: true,
    expiresAt: reward.expiresAt,
    isExpired,
    isClaimed,
  }
}

// =============================================================================
// FACTORY-GENERATED SELECTORS
// =============================================================================

const baseSelectors = createSelectorHooks<ActiveRandomReward, RandomRewardViewModel, RandomRewardIconInfo>({
  useRegistry: useRandomRewardRegistry,
  buildViewModel: buildRandomRewardViewModel,
  emptyViewModel: EMPTY_VIEW_MODEL,
  buildIconInfo: buildRandomRewardIconInfo,
  emptyIconInfo: EMPTY_ICON_INFO,
})

// =============================================================================
// RE-EXPORTED SELECTORS (with original names for backwards compatibility)
// =============================================================================

/**
 * Hook to get a single reward by ID
 */
export function useRandomReward(rewardId: string | null): ActiveRandomReward | null {
  return baseSelectors.useItem(rewardId)
}

/**
 * Hook to get reward IDs only
 */
export function useRandomRewardIds(): string[] {
  return baseSelectors.useIds()
}

/**
 * Hook to get all reward entries as an array
 */
export function useRandomRewardEntries(): [string, ActiveRandomReward][] {
  return baseSelectors.useEntries()
}

/**
 * Hook to check if a reward exists
 */
export function useRandomRewardExists(rewardId: string): boolean {
  return baseSelectors.useExists(rewardId)
}

/**
 * Hook to get the count of rewards
 */
export function useRandomRewardCount(): number {
  return baseSelectors.useCount()
}

/**
 * Hook to get initialization flags
 */
export function useRandomRewardInitFlags() {
  return baseSelectors.useInitFlags()
}

/**
 * Hook to get the view model for a specific reward
 */
export function useRandomRewardViewModel(rewardId: string | null): RandomRewardViewModel {
  return baseSelectors.useViewModel(rewardId)
}

/**
 * Hook to get lightweight icon info for a specific random reward
 */
export function useRandomRewardIconInfo(rewardId: string | null): RandomRewardIconInfo {
  return baseSelectors.useIconInfo(rewardId)
}

// =============================================================================
// ADDITIONAL SELECTORS (not covered by factory)
// =============================================================================

/**
 * Hook to get rewards filtered by theme
 */
export function useRandomRewardsByTheme(theme: RandomRewardTheme): ActiveRandomReward[] {
  const rewards = useRandomRewardRegistry(useShallow((state) => state.items))
  return useMemo(() => Array.from(rewards.values()).filter((r) => r.config.theme === theme), [rewards, theme])
}

/**
 * Hook to get available (unclaimed, not expired) rewards
 */
export function useAvailableRandomRewards(): ActiveRandomReward[] {
  const rewards = useRandomRewardRegistry(useShallow((state) => state.items))
  const now = useSelectorClock(rewards.size > 0)
  return useMemo(() => {
    return Array.from(rewards.values()).filter((r) => r.status === 'available' && r.expiresAt > now)
  }, [rewards, now])
}

/**
 * Hook to check if there are any active rewards
 */
export function useHasActiveRandomRewards(): boolean {
  return useRandomRewardRegistry((state) => state.items.size > 0)
}

// =============================================================================
// SELECTED REWARD SELECTORS
// =============================================================================

/**
 * Hook to get the currently selected reward ID
 */
export function useSelectedRandomRewardId(): string | null {
  return useRandomRewardRegistry((state) => state.selectedRewardId)
}

/**
 * Hook to check if dialog should be open
 */
export function useIsRandomRewardDialogOpen(): boolean {
  return useRandomRewardRegistry((state) => state.selectedRewardId !== null)
}

/**
 * Hook to check if claim is in progress
 */
export function useIsClaimingInProgress(): boolean {
  return useRandomRewardRegistry((state) => state.isClaimingInProgress)
}

/**
 * Hook to get the view model for the currently selected reward
 */
export function useSelectedRandomRewardViewModel(): RandomRewardViewModel {
  const selectedId = useSelectedRandomRewardId()
  const reward = useRandomReward(selectedId)
  const now = useSelectorClock(reward != null)
  return useMemo(() => buildRandomRewardViewModel(reward, now), [reward, now])
}

/**
 * Hook to get selected reward data for dialog
 */
export function useSelectedRandomRewardData() {
  const selectedRewardId = useRandomRewardRegistry((state) => state.selectedRewardId)
  const isClaimingInProgress = useRandomRewardRegistry((state) => state.isClaimingInProgress)
  const reward = useRandomReward(selectedRewardId)

  return useMemo(() => {
    if (!reward) {
      return {
        reward: null,
        theme: 'default' as RandomRewardTheme,
        prizes: [] as PrizeViewModel[],
        wonPrize: undefined as GeneratedPrize | undefined,
        isClaimed: false,
        isSpinning: isClaimingInProgress,
      }
    }

    return {
      reward,
      theme: reward.config.theme,
      prizes: createPrizeViewModels(reward.prizes, reward.wonPrizeIndex),
      wonPrize: reward.wonPrize,
      isClaimed: reward.status === 'claimed',
      isSpinning: isClaimingInProgress,
    }
  }, [reward, isClaimingInProgress])
}

// =============================================================================
// ACTION SELECTORS
// =============================================================================

/**
 * Hook to get registry actions
 */
export function useRandomRewardActions() {
  return useRandomRewardRegistry(
    useShallow((state) => ({
      create: state.create,
      remove: state.remove,
      clear: state.clear,
      claim: state.claim,
      selectReward: state.selectReward,
      clearSelection: state.clearSelection,
      markInitialized: state.markInitialized,
      resetInitFlags: state.resetInitFlags,
    })),
  )
}

/**
 * Hook to get debug actions
 */
export function useRandomRewardDebugActions() {
  return useRandomRewardRegistry(
    useShallow((state) => ({
      debug_expire: state.debug_expire,
      debug_reset: state.debug_reset,
      debug_setWonPrize: state.debug_setWonPrize,
      debug_startSpinning: state.debug_startSpinning,
      debug_stopSpinning: state.debug_stopSpinning,
      debug_presetAndClaim: state.debug_presetAndClaim,
    })),
  )
}

/**
 * Hook to get simulation actions for testing
 */
export function useRandomRewardSimulationActions() {
  return useRandomRewardRegistry(
    useShallow((state) => ({
      claimWithSimulation: state.claimWithSimulation,
      debug_startSpinning: state.debug_startSpinning,
      debug_stopSpinning: state.debug_stopSpinning,
    })),
  )
}
