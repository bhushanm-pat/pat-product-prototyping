/**
 * Backoffice URL State Store
 *
 * Stores URL-driven initial state for backoffice views.
 * Used to open specific editors with preselected values via URL params.
 */

import { create } from 'zustand'

interface BoUrlState {
  /** Which editor should open on load */
  initialEditor: 'chainoffer' | null
  /** Map type to preselect in chain offer editor */
  initialMapType: 'list' | 'figma_map' | 'dynamic_figma' | null
  /** Whether the initial state has been consumed */
  consumed: boolean

  // Actions
  setInitialEditor: (editor: 'chainoffer' | null) => void
  setInitialMapType: (mapType: 'list' | 'figma_map' | 'dynamic_figma' | null) => void
  consume: () => void
  reset: () => void
}

/**
 * Provides the use Bo Url State Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useBoUrlStateStore = create<BoUrlState>((set) => ({
  initialEditor: null,
  initialMapType: null,
  consumed: false,

  setInitialEditor: (editor) => {
    set({ initialEditor: editor })
  },
  setInitialMapType: (mapType) => {
    set({ initialMapType: mapType })
  },
  consume: () => {
    set({ consumed: true })
  },
  reset: () => {
    set({ initialEditor: null, initialMapType: null, consumed: false })
  },
}))
