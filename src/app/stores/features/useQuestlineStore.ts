import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type {
  AppState,
  ButtonState,
  HeaderState,
  QuestState,
  RewardsState,
} from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

/**
 * State machine transition orders for questline states.
 * These define the valid cycling sequences for each state type.
 *
 * @remarks
 * Quest states follow a progression: locked → active → unclaimed → completed
 * Header states cycle through: active → success → fail
 * Rewards states cycle through: active → fail → claimed → unclaimed
 */
const QUEST_STATE_ORDER: QuestState[] = ['locked', 'active', 'unclaimed', 'completed']
const HEADER_STATE_ORDER: HeaderState[] = ['active', 'success', 'fail']
const REWARDS_STATE_ORDER: RewardsState[] = ['active', 'fail', 'claimed', 'unclaimed']

/**
 * Questline state structure
 */
interface QuestlineState {
  /** Map of quest keys to their current states */
  questStates: Record<string, QuestState>
  /** Current header component state */
  headerState: HeaderState
  /** Current rewards component state */
  rewardsState: RewardsState
  /** Current button component state */
  buttonState: ButtonState
  /** Whether an animation is currently playing */
  isAnimating: boolean
}

/**
 * Questline store actions
 */
interface QuestlineActions {
  /** Initialize quest states from a list of quest keys */
  initializeQuests: (questKeys: string[]) => void
  /** Set a specific quest's state */
  setQuestState: (questKey: string, state: QuestState) => void
  /** Cycle a quest through its state machine (locked → active → unclaimed → completed) */
  cycleQuestState: (questKey: string) => void
  /** Set the header state */
  setHeaderState: (state: HeaderState) => void
  /** Cycle the header through its state machine (active → success → fail) */
  cycleHeaderState: () => void
  /** Set the rewards state */
  setRewardsState: (state: RewardsState) => void
  /** Cycle the rewards through its state machine (active → fail → claimed → unclaimed) */
  cycleRewardsState: () => void
  /** Set the button state */
  setButtonState: (state: ButtonState) => void
  /** Set whether an animation is playing */
  setIsAnimating: (isAnimating: boolean) => void
  /** Mark the current animation as finished */
  finishAnimation: () => void
  /** Reset all states to their initial values */
  resetAllStates: () => void
}

/**
 * Questline Store - manages questline component states using state machine patterns.
 *
 * Replaces QuestlineContext with Zustand for better performance and simpler API.
 * Each state type has its own cycle order, enabling predictable state transitions.
 *
 * ## State Machines
 *
 * **Quest States:**
 * ```
 * locked → active → unclaimed → completed → (loops to locked)
 * ```
 *
 * **Header States:**
 * ```
 * active → success → fail → (loops to active)
 * ```
 *
 * **Rewards States:**
 * ```
 * active → fail → claimed → unclaimed → (loops to active)
 * ```
 *
 * @example
 * ```tsx
 * // Initialize quests
 * const initializeQuests = useQuestlineStore((state) => state.initializeQuests)
 * initializeQuests(['quest1', 'quest2', 'quest3'])
 *
 * // Cycle a quest's state
 * const cycleQuestState = useQuestlineStore((state) => state.cycleQuestState)
 * cycleQuestState('quest1') // locked → active
 *
 * // Use with useShallow for multiple values
 * const { questStates, setQuestState } = useQuestlineState()
 * ```
 */
export const useQuestlineStore = create<QuestlineState & QuestlineActions>((set, get) => ({
  // Initial state
  questStates: {},
  headerState: 'active',
  rewardsState: 'active',
  buttonState: 'default',
  isAnimating: false,

  // Quest management
  initializeQuests: (questKeys: string[]) => {
    set({
      questStates: questKeys.reduce<Record<string, QuestState>>((acc, key) => {
        acc[key] = 'locked'
        return acc
      }, {}),
    })
  },

  setQuestState: (questKey: string, state: QuestState) => {
    set((prev) => ({
      questStates: { ...prev.questStates, [questKey]: state },
    }))
  },

  cycleQuestState: (questKey: string) => {
    const currentState = get().questStates[questKey] ?? 'locked'
    const currentIndex = QUEST_STATE_ORDER.indexOf(currentState)
    const nextState = QUEST_STATE_ORDER[(currentIndex + 1) % QUEST_STATE_ORDER.length] ?? 'locked'
    set((prev) => ({
      questStates: { ...prev.questStates, [questKey]: nextState },
    }))
  },

  // Header management
  setHeaderState: (state: HeaderState) => {
    set({ headerState: state })
  },

  cycleHeaderState: () => {
    const currentIndex = HEADER_STATE_ORDER.indexOf(get().headerState)
    const nextState = HEADER_STATE_ORDER[(currentIndex + 1) % HEADER_STATE_ORDER.length] ?? 'active'
    set({ headerState: nextState })
  },

  // Rewards management
  setRewardsState: (state: RewardsState) => {
    set({ rewardsState: state })
  },

  cycleRewardsState: () => {
    const currentIndex = REWARDS_STATE_ORDER.indexOf(get().rewardsState)
    const nextState = REWARDS_STATE_ORDER[(currentIndex + 1) % REWARDS_STATE_ORDER.length] ?? 'active'
    set({ rewardsState: nextState })
  },

  // Button management
  setButtonState: (state: ButtonState) => {
    set({ buttonState: state })
  },

  // Animation management
  setIsAnimating: (isAnimating: boolean) => {
    set({ isAnimating })
  },

  finishAnimation: () => {
    set({ isAnimating: false })
  },

  // Reset functionality
  resetAllStates: () => {
    set((prev) => ({
      questStates: Object.keys(prev.questStates).reduce<Record<string, QuestState>>((acc, key) => {
        acc[key] = 'locked'
        return acc
      }, {}),
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
      isAnimating: false,
    }))
  },
}))

// ============================================
// Pre-composed selectors with useShallow
// ============================================

/**
 * Hook to get the full questline state with shallow comparison.
 * This matches the state object shape from the old QuestlineContext.
 *
 * @returns The complete AppState object
 *
 * @example
 * ```tsx
 * const state = useQuestlineAppState()
 * console.log(state.questStates, state.headerState)
 * ```
 */
export const useQuestlineAppState = (): AppState =>
  useQuestlineStore(
    useShallow((state) => ({
      questStates: state.questStates,
      headerState: state.headerState,
      rewardsState: state.rewardsState,
      buttonState: state.buttonState,
      isAnimating: state.isAnimating,
    })),
  )

/**
 * Hook to get questline state and common actions with shallow comparison.
 *
 * @returns Object containing state and common manipulation functions
 *
 * @example
 * ```tsx
 * const {
 *   questStates,
 *   setQuestState,
 *   cycleQuestState,
 *   resetAllStates,
 * } = useQuestlineState()
 * ```
 */
export const useQuestlineState = () =>
  useQuestlineStore(
    useShallow((state) => ({
      questStates: state.questStates,
      headerState: state.headerState,
      rewardsState: state.rewardsState,
      buttonState: state.buttonState,
      isAnimating: state.isAnimating,
      initializeQuests: state.initializeQuests,
      setQuestState: state.setQuestState,
      cycleQuestState: state.cycleQuestState,
      setHeaderState: state.setHeaderState,
      cycleHeaderState: state.cycleHeaderState,
      setRewardsState: state.setRewardsState,
      cycleRewardsState: state.cycleRewardsState,
      setButtonState: state.setButtonState,
      setIsAnimating: state.setIsAnimating,
      finishAnimation: state.finishAnimation,
      resetAllStates: state.resetAllStates,
    })),
  )

/**
 * Hook to get a specific quest's state.
 *
 * @param questKey - The key of the quest to get state for
 * @returns The quest's current state, defaults to 'locked' if not found
 *
 * @example
 * ```tsx
 * const questState = useQuestState('quest1')
 * if (questState === 'unclaimed') {
 *   // Show claim button
 * }
 * ```
 */
export const useQuestState = (questKey: string): QuestState =>
  useQuestlineStore((state) => state.questStates[questKey] ?? 'locked')
