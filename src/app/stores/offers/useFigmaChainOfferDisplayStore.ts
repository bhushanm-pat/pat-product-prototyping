/**
 * Figma Chain Offer Display Store
 *
 * Manages display preferences for the Figma-themed chain offer dialog.
 * Written by the editor panel (demo-ui); read by FigmaChainOfferDialog (app).
 *
 * Separated from the chain offer simulator config because these are
 * visual preview controls, not offer configuration.
 */

import { create } from 'zustand'

/** Classic = legacy theme without reward slots. Dynamic = newer theme with reward templates. */
export type FigmaThemeMode = 'classic' | 'dynamic'

interface FigmaChainOfferDisplayState {
  // --- User preferences (written by editor) ---
  /** Which theme ZIP to load. */
  themeMode: FigmaThemeMode
  showForeground: boolean
  showRewards: boolean
  /** Selected slot count. 0 means "use maximum available". */
  slotCount: number
  /** Incremented to trigger reward re-generation. */
  rerollTrigger: number

  // --- Theme capabilities (written by dialog after ZIP load) ---
  hasForeground: boolean
  hasRewardData: boolean
  availableSlotCounts: string[]
}

interface FigmaChainOfferDisplayActions {
  setThemeMode: (mode: FigmaThemeMode) => void
  setShowForeground: (show: boolean) => void
  setShowRewards: (show: boolean) => void
  setSlotCount: (count: number) => void
  reroll: () => void
  /** Called by FigmaChainOfferDialog after theme ZIP is parsed. */
  setThemeCapabilities: (capabilities: {
    hasForeground: boolean
    hasRewardData: boolean
    availableSlotCounts: string[]
  }) => void
  /** Reset capabilities when dialog closes or theme changes. */
  resetThemeCapabilities: () => void
  /** Restore the store to its initial state (for test cleanup) */
  reset: () => void
}

type FigmaChainOfferDisplayStore = FigmaChainOfferDisplayState & FigmaChainOfferDisplayActions

function getFiniteSlotCounts(availableSlotCounts: readonly string[]): number[] {
  return Array.from(
    new Set(
      availableSlotCounts
        .map((slotCount) => Number(slotCount))
        .filter((slotCount) => Number.isInteger(slotCount) && slotCount > 0),
    ),
  ).sort((a, b) => a - b)
}

function normalizeSlotCount(slotCount: number, availableSlotCounts: readonly number[]): number {
  if (!Number.isFinite(slotCount)) return availableSlotCounts.at(-1) ?? 0

  const normalized = Math.floor(slotCount)
  if (availableSlotCounts.length === 0) return normalized > 0 ? normalized : 0
  if (normalized === 0 || !availableSlotCounts.includes(normalized)) return availableSlotCounts.at(-1) ?? 0

  return normalized
}

const initialFigmaChainOfferDisplayState: FigmaChainOfferDisplayState = {
  themeMode: 'classic',
  showForeground: true,
  showRewards: true,
  slotCount: 0,
  rerollTrigger: 0,
  hasForeground: false,
  hasRewardData: false,
  availableSlotCounts: [],
}

/**
 * Provides the use Figma Chain Offer Display Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useFigmaChainOfferDisplayStore = create<FigmaChainOfferDisplayStore>()((set) => ({
  // Defaults
  ...initialFigmaChainOfferDisplayState,
  availableSlotCounts: [...initialFigmaChainOfferDisplayState.availableSlotCounts],

  setThemeMode: (mode) => {
    set({ themeMode: mode, slotCount: 0 })
  },
  setShowForeground: (show) => {
    set({ showForeground: show })
  },
  setShowRewards: (show) => {
    set({ showRewards: show })
  },
  setSlotCount: (count) => {
    set((s) => ({ slotCount: normalizeSlotCount(count, getFiniteSlotCounts(s.availableSlotCounts)) }))
  },
  reroll: () => {
    set((s) => ({ rerollTrigger: s.rerollTrigger + 1 }))
  },
  setThemeCapabilities: ({ hasForeground, hasRewardData, availableSlotCounts }) => {
    const validSlotCounts = getFiniteSlotCounts(availableSlotCounts)
    set((s) => ({
      hasForeground,
      hasRewardData,
      availableSlotCounts: validSlotCounts.map(String),
      slotCount: normalizeSlotCount(s.slotCount, validSlotCounts),
    }))
  },
  resetThemeCapabilities: () => {
    set({
      hasForeground: false,
      hasRewardData: false,
      availableSlotCounts: [],
    })
  },
  reset: () => {
    set({
      ...initialFigmaChainOfferDisplayState,
      availableSlotCounts: [...initialFigmaChainOfferDisplayState.availableSlotCounts],
    })
  },
}))
