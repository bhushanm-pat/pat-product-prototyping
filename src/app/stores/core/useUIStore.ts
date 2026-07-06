import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { AnimationType } from '@/app/animations/revealAnimations'

/**
 * Dialog visibility state for all application dialogs
 */
export interface DialogState {
  chainOffer: boolean
  questline: boolean
  simpleQuest: boolean
  figmaQuest: boolean
  loyalty: boolean
  lowOnFunds: boolean
  randomReward: boolean
  dailyBonus: boolean
  freeSpins: boolean
  purchaseSuccess: boolean
  purchaseError: boolean
  search: boolean
  welcome: boolean
}

export type DialogName = keyof DialogState

export const LEGACY_STORE_DIALOG_NAMES = [
  'loyalty',
  'lowOnFunds',
  'dailyBonus',
  'freeSpins',
  'purchaseSuccess',
  'purchaseError',
  'search',
  'welcome',
] as const satisfies readonly DialogName[]

export type LegacyStoreDialogName = (typeof LEGACY_STORE_DIALOG_NAMES)[number]
export type LegacyStoreDialogState = Pick<DialogState, LegacyStoreDialogName>

/**
 * Sidebar state
 */
interface SidebarState {
  isOpen: boolean
}

/**
 * Animation selection and replay state
 */
interface AnimationState {
  selectedType: AnimationType
  replayTrigger: number
}

/**
 * Complete UI state structure
 */
interface UIState {
  dialogs: DialogState
  sidebar: SidebarState
  animation: AnimationState
}

/**
 * UI store actions
 */
interface UIActions {
  /** Open a specific dialog by name */
  openDialog: (name: DialogName) => void
  /** Close a specific dialog by name */
  closeDialog: (name: DialogName) => void
  /** Toggle a specific dialog by name */
  toggleDialog: (name: DialogName) => void
  /** Toggle the sidebar open/closed */
  toggleSidebar: () => void
  /** Set the sidebar open state directly */
  setSidebarOpen: (isOpen: boolean) => void
  /** Set the selected animation type */
  setSelectedAnimation: (type: AnimationType) => void
  /** Trigger a replay of animations */
  triggerReplay: () => void
  /** Restore the store to its initial state (for test cleanup) */
  reset: () => void
}

export const INITIAL_DIALOGS_STATE: DialogState = {
  chainOffer: false,
  questline: false,
  simpleQuest: false,
  figmaQuest: false,
  loyalty: false,
  lowOnFunds: false,
  randomReward: false,
  dailyBonus: false,
  freeSpins: false,
  purchaseSuccess: false,
  purchaseError: false,
  search: false,
  welcome: false,
}

const initialUIState: UIState = {
  dialogs: INITIAL_DIALOGS_STATE,
  sidebar: {
    isOpen: false, // Always closed by default for mobile mock
  },
  animation: {
    selectedType: 'stagger-inview',
    replayTrigger: 0,
  },
}

/**
 * UI Store - manages dialog visibility, sidebar state, and animation selection.
 *
 * @example
 * ```tsx
 * // Read dialog state
 * const isOpen = useUIStore((state) => state.dialogs.chainOffer)
 *
 * // Open a dialog
 * const openDialog = useUIStore((state) => state.openDialog)
 * openDialog('chainOffer')
 *
 * // Use with useShallow for multiple values
 * const { isOpen, toggle } = useSidebarState()
 * ```
 */
export const useUIStore = create<UIState & UIActions>((set) => ({
  // Initial state
  dialogs: { ...initialUIState.dialogs },
  sidebar: { ...initialUIState.sidebar },
  animation: { ...initialUIState.animation },

  // Dialog actions
  openDialog: (name) => {
    set((state) => ({
      dialogs: { ...state.dialogs, [name]: true },
    }))
  },

  closeDialog: (name) => {
    set((state) => ({
      dialogs: { ...state.dialogs, [name]: false },
    }))
  },

  toggleDialog: (name) => {
    set((state) => ({
      dialogs: { ...state.dialogs, [name]: !state.dialogs[name] },
    }))
  },

  // Sidebar actions
  toggleSidebar: () => {
    set((state) => ({
      sidebar: { isOpen: !state.sidebar.isOpen },
    }))
  },

  setSidebarOpen: (isOpen) => {
    set({ sidebar: { isOpen } })
  },

  // Animation actions
  setSelectedAnimation: (type) => {
    set((state) => ({
      animation: { ...state.animation, selectedType: type },
    }))
  },

  triggerReplay: () => {
    set((state) => ({
      animation: { ...state.animation, replayTrigger: state.animation.replayTrigger + 1 },
    }))
  },

  reset: () => {
    set({
      dialogs: { ...initialUIState.dialogs },
      sidebar: { ...initialUIState.sidebar },
      animation: { ...initialUIState.animation },
    })
  },
}))

// ============================================
// Pre-composed selectors with useShallow
// ============================================

/**
 * Hook to get a single dialog's open state
 *
 * @param dialogName - The name of the dialog to check
 * @returns Whether the dialog is currently open
 *
 * @example
 * ```tsx
 * const isChainOfferOpen = useDialogState('chainOffer')
 * ```
 */
export const useDialogState = (dialogName: DialogName): boolean => useUIStore((state) => state.dialogs[dialogName])

/**
 * Hook to get dialog state for dialogs still rendered by LegacyStoreDialogs.
 *
 * @returns Legacy dialog visibility state with shallow comparison.
 */
export const useLegacyStoreDialogStates = (): LegacyStoreDialogState =>
  useUIStore(
    useShallow((state) => ({
      loyalty: state.dialogs.loyalty,
      lowOnFunds: state.dialogs.lowOnFunds,
      dailyBonus: state.dialogs.dailyBonus,
      freeSpins: state.dialogs.freeSpins,
      purchaseSuccess: state.dialogs.purchaseSuccess,
      purchaseError: state.dialogs.purchaseError,
      search: state.dialogs.search,
      welcome: state.dialogs.welcome,
    })),
  )

/**
 * Hook to get whether the sidebar is currently open.
 *
 * @returns Whether the sidebar drawer is open
 *
 * @example
 * ```tsx
 * const isSidebarOpen = useSidebarOpen()
 * ```
 */
export const useSidebarOpen = (): boolean => useUIStore((state) => state.sidebar.isOpen)

/**
 * Hook to get sidebar state and toggle action with shallow comparison
 *
 * @returns Object containing isOpen state and toggle function
 *
 * @example
 * ```tsx
 * const { isOpen, toggle } = useSidebarState()
 * ```
 */
export const useSidebarState = () =>
  useUIStore(
    useShallow((state) => ({
      isOpen: state.sidebar.isOpen,
      toggle: state.toggleSidebar,
      setOpen: state.setSidebarOpen,
    })),
  )

/**
 * Hook to get animation state and actions with shallow comparison
 *
 * @returns Object containing animation type, replay trigger, and actions
 *
 * @example
 * ```tsx
 * const { selectedType, replayTrigger, setSelectedAnimation, triggerReplay } = useAnimationState()
 * ```
 */
export const useAnimationState = () =>
  useUIStore(
    useShallow((state) => ({
      selectedType: state.animation.selectedType,
      replayTrigger: state.animation.replayTrigger,
      setSelectedAnimation: state.setSelectedAnimation,
      triggerReplay: state.triggerReplay,
    })),
  )

/**
 * Hook to get all dialog actions with shallow comparison
 *
 * @returns Object containing open, close, and toggle functions
 *
 * @example
 * ```tsx
 * const { openDialog, closeDialog } = useDialogActions()
 * openDialog('chainOffer')
 * ```
 */
export const useDialogActions = () =>
  useUIStore(
    useShallow((state) => ({
      openDialog: state.openDialog,
      closeDialog: state.closeDialog,
      toggleDialog: state.toggleDialog,
      reset: state.reset,
    })),
  )
