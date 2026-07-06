/**
 * Random Reward Store
 *
 * Manages the state for random rewards using the Wheel of Fortune mini-game.
 * Matches production architecture from @patrianna-ui-features/random-rewards.
 *
 * Flow:
 * 1. Backend assigns reward → reward added to store with 'assigned' status
 * 2. Placement popup shown → user clicks "Open"
 * 3. Wheel dialog opens → user clicks "Spin"
 * 4. Wheel spins to winningItemIndex → celebration shown
 * 5. User claims → status becomes 'completed'
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { RandomReward, PrizeTableItem } from '@/app/types/random-reward'

// =============================================================================
// STATE TYPES
// =============================================================================

/**
 * Random reward store state
 */
interface RandomRewardState {
  /** Map of reward code to reward data */
  rewards: Map<string, RandomReward>

  /** Whether the rewards list dialog is open */
  isListDialogOpen: boolean

  /** Reward ID for placement popup (null = hidden) */
  placementRewardId: string | null

  /** Reward ID for wheel dialog (null = hidden) */
  wheelRewardId: string | null

  /** Whether wheel is currently spinning */
  isSpinning: boolean

  /** The won prize after spin completes */
  wonPrize: PrizeTableItem | null
}

/**
 * Random reward store actions
 */
interface RandomRewardActions {
  // ─────────────────────────────────────────────────────────────────────────
  // Reward Management
  // ─────────────────────────────────────────────────────────────────────────

  /** Add a new reward (simulates backend assignment) */
  assignReward: (reward: RandomReward) => void

  /** Remove a reward by code */
  removeReward: (rewardCode: string) => void

  /** Clear all rewards */
  clearAllRewards: () => void

  /** Update reward status */
  updateRewardStatus: (rewardCode: string, status: RandomReward['status']) => void

  // ─────────────────────────────────────────────────────────────────────────
  // List Dialog
  // ─────────────────────────────────────────────────────────────────────────

  /** Open the rewards list dialog (shows all available rewards) */
  openListDialog: () => void

  /** Close the rewards list dialog */
  closeListDialog: () => void

  // ─────────────────────────────────────────────────────────────────────────
  // Placement Popup
  // ─────────────────────────────────────────────────────────────────────────

  /** Show placement popup for a reward */
  showPlacement: (rewardCode: string) => void

  /** Hide placement popup */
  hidePlacement: () => void

  // ─────────────────────────────────────────────────────────────────────────
  // Wheel Dialog
  // ─────────────────────────────────────────────────────────────────────────

  /** Open wheel dialog for a reward */
  openWheel: (rewardCode: string) => void

  /** Close wheel dialog */
  closeWheel: () => void

  /** Start spin animation */
  startSpin: () => void

  /** Complete spin and show won prize */
  completeSpin: (wonPrize: PrizeTableItem) => void

  // ─────────────────────────────────────────────────────────────────────────
  // Claim
  // ─────────────────────────────────────────────────────────────────────────

  /** Claim the reward (mark as completed) */
  claimReward: (rewardCode: string) => void

  // ─────────────────────────────────────────────────────────────────────────
  // Queries
  // ─────────────────────────────────────────────────────────────────────────

  /** Get reward by code */
  getReward: (rewardCode: string) => RandomReward | undefined

  /** Get all assigned (available) rewards */
  getAssignedRewards: () => RandomReward[]
}

type RandomRewardStore = RandomRewardState & RandomRewardActions
type RandomRewardSet = (
  partial: Partial<RandomRewardStore> | ((state: RandomRewardStore) => Partial<RandomRewardStore>),
) => void
type RandomRewardGet = () => RandomRewardStore

function createRandomRewardActions(set: RandomRewardSet, get: RandomRewardGet): RandomRewardActions {
  return {
    assignReward: createAssignRewardAction(set),
    removeReward: createRemoveRewardAction(set),
    clearAllRewards: () => {
      set(getInitialDialogState({ rewards: new Map() }))
    },
    updateRewardStatus: createUpdateRewardStatusAction(set),
    openListDialog: () => {
      set({ isListDialogOpen: true })
    },
    closeListDialog: () => {
      set({ isListDialogOpen: false })
    },
    showPlacement: createShowPlacementAction(set, get),
    hidePlacement: () => {
      set({ placementRewardId: null })
    },
    openWheel: createOpenWheelAction(set, get),
    closeWheel: () => {
      set({ wheelRewardId: null, isSpinning: false, wonPrize: null })
    },
    startSpin: () => {
      set({ isSpinning: true })
    },
    completeSpin: (wonPrize) => {
      set({ isSpinning: false, wonPrize })
    },
    claimReward: createClaimRewardAction(set, get),
    getReward: (rewardCode) => get().rewards.get(rewardCode),
    getAssignedRewards: () => Array.from(get().rewards.values()).filter((r) => r.status === 'assigned'),
  }
}

function getInitialDialogState(partial: Partial<RandomRewardState> = {}): RandomRewardState {
  return {
    rewards: new Map(),
    isListDialogOpen: false,
    placementRewardId: null,
    wheelRewardId: null,
    isSpinning: false,
    wonPrize: null,
    ...partial,
  }
}

function createAssignRewardAction(set: RandomRewardSet): RandomRewardActions['assignReward'] {
  return (reward) => {
    set((state) => {
      const newRewards = new Map(state.rewards)
      newRewards.set(reward.code, reward)
      return { rewards: newRewards }
    })
  }
}

function createRemoveRewardAction(set: RandomRewardSet): RandomRewardActions['removeReward'] {
  return (rewardCode) => {
    set((state) => {
      const newRewards = new Map(state.rewards)
      newRewards.delete(rewardCode)
      return { rewards: newRewards }
    })
  }
}

function createUpdateRewardStatusAction(set: RandomRewardSet): RandomRewardActions['updateRewardStatus'] {
  return (rewardCode, status) => {
    set((state) => {
      const reward = state.rewards.get(rewardCode)
      if (!reward) return state

      const newRewards = new Map(state.rewards)
      newRewards.set(rewardCode, { ...reward, status })
      return { rewards: newRewards }
    })
  }
}

function createShowPlacementAction(set: RandomRewardSet, get: RandomRewardGet): RandomRewardActions['showPlacement'] {
  return (rewardCode) => {
    const reward = get().rewards.get(rewardCode)
    if (reward?.status === 'assigned') {
      set({ placementRewardId: rewardCode })
    }
  }
}

function createOpenWheelAction(set: RandomRewardSet, get: RandomRewardGet): RandomRewardActions['openWheel'] {
  return (rewardCode) => {
    const reward = get().rewards.get(rewardCode)
    if (reward?.status !== 'assigned') return

    set({ wheelRewardId: rewardCode, placementRewardId: null, isSpinning: false, wonPrize: null })
  }
}

function createClaimRewardAction(set: RandomRewardSet, get: RandomRewardGet): RandomRewardActions['claimReward'] {
  return (rewardCode) => {
    const state = get()
    const reward = state.rewards.get(rewardCode)
    if (!reward) return

    const newRewards = new Map(state.rewards)
    newRewards.set(rewardCode, { ...reward, status: 'completed' })
    set({ rewards: newRewards, wheelRewardId: null, placementRewardId: null, isSpinning: false, wonPrize: null })
  }
}

// =============================================================================
// STORE
// =============================================================================

/**
 * Provides the use Random Reward Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useRandomRewardStore = create<RandomRewardStore>((set, get) => ({
  // ─────────────────────────────────────────────────────────────────────────
  // Initial State
  // ─────────────────────────────────────────────────────────────────────────

  rewards: new Map(),
  isListDialogOpen: false,
  placementRewardId: null,
  wheelRewardId: null,
  isSpinning: false,
  wonPrize: null,
  ...createRandomRewardActions(set, get),
}))

// =============================================================================
// SELECTORS
// =============================================================================

/**
 * Hook to check if list dialog should be shown
 */
export const useIsListDialogOpen = () => useRandomRewardStore((state) => state.isListDialogOpen)

/**
 * Hook to check if placement popup should be shown
 */
export const useIsPlacementOpen = () => useRandomRewardStore((state) => state.placementRewardId !== null)

/**
 * Hook to get the placement reward
 */
export const usePlacementReward = () =>
  useRandomRewardStore(
    useShallow((state) => {
      const rewardId = state.placementRewardId
      return rewardId ? (state.rewards.get(rewardId) ?? null) : null
    }),
  )

/**
 * Hook to check if wheel dialog should be shown
 */
export const useIsWheelOpen = () => useRandomRewardStore((state) => state.wheelRewardId !== null)

/**
 * Hook to get the wheel reward
 */
export const useWheelReward = () =>
  useRandomRewardStore(
    useShallow((state) => {
      const rewardId = state.wheelRewardId
      return rewardId ? (state.rewards.get(rewardId) ?? null) : null
    }),
  )

/**
 * Hook to get wheel state
 */
export const useWheelState = () =>
  useRandomRewardStore(
    useShallow((state) => ({
      isSpinning: state.isSpinning,
      wonPrize: state.wonPrize,
      rewardCode: state.wheelRewardId,
    })),
  )

/**
 * Hook to get random reward actions
 */
export const useRandomRewardActions = () =>
  useRandomRewardStore(
    useShallow((state) => ({
      assignReward: state.assignReward,
      removeReward: state.removeReward,
      clearAllRewards: state.clearAllRewards,
      updateRewardStatus: state.updateRewardStatus,
      openListDialog: state.openListDialog,
      closeListDialog: state.closeListDialog,
      showPlacement: state.showPlacement,
      hidePlacement: state.hidePlacement,
      openWheel: state.openWheel,
      closeWheel: state.closeWheel,
      startSpin: state.startSpin,
      completeSpin: state.completeSpin,
      claimReward: state.claimReward,
      getReward: state.getReward,
      getAssignedRewards: state.getAssignedRewards,
    })),
  )

/**
 * Hook to get rewards map (raw Map reference)
 *
 * Note: Returns the raw Map to avoid creating new array references.
 * Filter for assigned rewards in your component using useMemo:
 *
 * @example
 * ```tsx
 * const rewards = useRewardsMap()
 * const assignedRewards = useMemo(
 *   () => Array.from(rewards.values()).filter(r => r.status === 'assigned'),
 *   [rewards]
 * )
 * ```
 */
export const useRewardsMap = () => useRandomRewardStore((state) => state.rewards)

/**
 * Hook to get reward count
 */
export const useRewardCount = () => useRandomRewardStore((state) => state.rewards.size)
