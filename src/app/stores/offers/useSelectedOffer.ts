/**
 * Selected Offer Store
 *
 * Manages which offer is currently selected for dialog display.
 * This is the bridge between clicking an icon and opening the correct dialog.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

// =============================================================================
// TYPES
// =============================================================================

export type OfferType = 'chainOffer' | 'questline'
export type DialogType =
  'simpleQuest' | 'questline' | 'figmaQuest' | 'sequentialSlimQuest' | 'chainOffer' | 'figmaChainOffer'

interface SelectedOfferState {
  /** Currently selected offer ID */
  selectedOfferId: string | null
  /** Type of the selected offer */
  selectedOfferType: OfferType | null
  /** Dialog type to render */
  dialogType: DialogType | null
}

interface SelectedOfferActions {
  /** Select an offer to open its dialog */
  selectOffer: (offerId: string, offerType: OfferType, dialogType: DialogType) => void
  /** Close the current dialog */
  closeOffer: () => void
  /** Restore the store to its initial (no selection) state */
  reset: () => void
}

// =============================================================================
// STORE
// =============================================================================

const initialState: SelectedOfferState = {
  selectedOfferId: null,
  selectedOfferType: null,
  dialogType: null,
}

/**
 * Provides the use Selected Offer Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useSelectedOfferStore = create<SelectedOfferState & SelectedOfferActions>((set) => ({
  ...initialState,

  selectOffer: (offerId, offerType, dialogType) => {
    set({
      selectedOfferId: offerId,
      selectedOfferType: offerType,
      dialogType,
    })
  },

  closeOffer: () => {
    set({ ...initialState })
  },

  reset: () => {
    set({ ...initialState })
  },
}))

// =============================================================================
// SELECTORS
// =============================================================================

/**
 * Get the current selection state
 */
export function useSelectedOfferState() {
  return useSelectedOfferStore(
    useShallow((state) => ({
      selectedOfferId: state.selectedOfferId,
      selectedOfferType: state.selectedOfferType,
      dialogType: state.dialogType,
    })),
  )
}

/**
 * Get the selection actions
 */
export function useSelectedOfferActions() {
  return useSelectedOfferStore(
    useShallow((state) => ({
      selectOffer: state.selectOffer,
      closeOffer: state.closeOffer,
      reset: state.reset,
    })),
  )
}

/**
 * Check if any offer is selected (dialog should be open)
 */
export function useIsOfferSelected(): boolean {
  return useSelectedOfferStore((state) => state.selectedOfferId !== null)
}

/**
 * Combined hook for dialog rendering - gets everything needed to render the dialog
 *
 * Note: This hook intentionally does NOT subscribe to the chainOffer/questline Maps
 * directly. Subscribing to raw Map objects causes infinite re-render loops because
 * the persist middleware creates new Map references on rehydration. Instead, use
 * the dedicated useChainOfferDialogProps and useQuestlineDialogProps hooks which
 * properly select individual offers by ID.
 */
export function useOfferDialogState() {
  const { selectedOfferId, selectedOfferType, dialogType } = useSelectedOfferState()
  const { closeOffer } = useSelectedOfferActions()

  const isOpen = selectedOfferId !== null

  return {
    isOpen,
    selectedOfferId,
    selectedOfferType,
    dialogType,
    closeOffer,
  }
}
