/**
 * Free Spins Store
 *
 * Manages state for free spins offers.
 * Tracks available free spins and provides activation.
 *
 * Updated to match native FreeSpinsModal interface:
 * - Supports multiple games per offer
 * - Currency type (GC/SC)
 *
 * @example
 * ```tsx
 * import { useFreeSpinsActions, useFreeSpinsData } from '@/app/stores/offers/useFreeSpinsStore'
 *
 * const { freeSpinsOffer, hasFreeSpins } = useFreeSpinsData()
 * const { activateFreeSpins, dismissOffer } = useFreeSpinsActions()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface FreeSpinGame {
  code: string
  name: string
  thumbnail?: string
}

export interface FreeSpinsOffer {
  id: string
  spinsCount: number
  currency: 'GC' | 'SC'
  games: FreeSpinGame[]
  expiresAt: number
}

interface FreeSpinsState {
  currentOffer: FreeSpinsOffer | null
  activatedSpins: Map<string, number> // gameCode -> remaining spins
}

interface FreeSpinsActions {
  /** Set a free spins offer */
  setOffer: (offer: FreeSpinsOffer | null) => void
  /** Grant a daily/reward SC free-spins offer, reusing the current game roster or the default. */
  grantSpins: (id: string, spinsCount: number) => void
  /** Activate the current offer */
  activateOffer: (gameCode: string) => void
  /** Dismiss the current offer without activating */
  dismissOffer: () => void
  /** Use a spin on a game */
  consumeSpin: (gameCode: string) => boolean
  /** Reset store */
  reset: () => void
}

type FreeSpinsStore = FreeSpinsState & FreeSpinsActions

/* -----------------------------------------------------------------------------
 * Initial State
 * -------------------------------------------------------------------------- */

const FREE_SPINS_MOCK_TTL_MS = 24 * 60 * 60 * 1000

/** Default game roster used by mock free-spins offers when none is carried over. */
const DEFAULT_FREE_SPINS_GAMES: FreeSpinGame[] = [
  { code: 'oa_aztec_fire', name: 'Aztec Fire' },
  { code: 'oa_gold_rush', name: 'Gold Rush' },
  { code: 'oa_lucky_gems', name: 'Lucky Gems' },
]

function createMockOffer(nowMs = Date.now()): FreeSpinsOffer {
  return {
    id: 'fs-welcome-001',
    spinsCount: 10,
    currency: 'SC',
    games: DEFAULT_FREE_SPINS_GAMES,
    expiresAt: nowMs + FREE_SPINS_MOCK_TTL_MS,
  }
}

function normalizeFreeSpinCount(spinsCount: number): number | null {
  if (!Number.isFinite(spinsCount)) return null

  const normalized = Math.floor(spinsCount)
  return normalized > 0 ? normalized : null
}

function normalizeFreeSpinsOffer(offer: FreeSpinsOffer | null): FreeSpinsOffer | null {
  if (offer === null) return null

  const spinsCount = normalizeFreeSpinCount(offer.spinsCount)
  if (spinsCount === null) return null

  return { ...offer, spinsCount }
}

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the use Free Spins Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useFreeSpinsStore = create<FreeSpinsStore>((set, get) => ({
  // State
  currentOffer: createMockOffer(),
  activatedSpins: new Map(),

  // Actions
  setOffer: (offer) => {
    set({ currentOffer: normalizeFreeSpinsOffer(offer) })
  },

  grantSpins: (id, spinsCount) => {
    const { currentOffer, setOffer } = get()
    setOffer({
      id,
      spinsCount,
      currency: 'SC',
      games: currentOffer?.games ?? DEFAULT_FREE_SPINS_GAMES,
      expiresAt: Date.now() + FREE_SPINS_MOCK_TTL_MS,
    })
  },

  activateOffer: (gameCode: string) => {
    const { currentOffer, activatedSpins } = get()
    if (!currentOffer) return
    const spinsCount = normalizeFreeSpinCount(currentOffer.spinsCount)
    if (spinsCount === null) {
      set({ currentOffer: null })
      return
    }

    const newActivatedSpins = new Map(activatedSpins)
    const existingSpins = normalizeFreeSpinCount(newActivatedSpins.get(gameCode) ?? 0) ?? 0
    newActivatedSpins.set(gameCode, existingSpins + spinsCount)

    set({
      currentOffer: null,
      activatedSpins: newActivatedSpins,
    })
  },

  dismissOffer: () => {
    set({ currentOffer: null })
  },

  consumeSpin: (gameCode) => {
    const { activatedSpins } = get()
    const storedRemaining = activatedSpins.get(gameCode) ?? 0
    const remaining = normalizeFreeSpinCount(storedRemaining)

    if (remaining === null) {
      if (activatedSpins.has(gameCode)) {
        const newActivatedSpins = new Map(activatedSpins)
        newActivatedSpins.delete(gameCode)
        set({ activatedSpins: newActivatedSpins })
      }
      return false
    }

    const newActivatedSpins = new Map(activatedSpins)
    const newRemaining = remaining - 1

    if (newRemaining === 0) {
      newActivatedSpins.delete(gameCode)
    } else {
      newActivatedSpins.set(gameCode, newRemaining)
    }

    set({ activatedSpins: newActivatedSpins })
    return true
  },

  reset: () => {
    set({
      currentOffer: createMockOffer(),
      activatedSpins: new Map(),
    })
  },
}))

/* -----------------------------------------------------------------------------
 * Selectors with useShallow
 * -------------------------------------------------------------------------- */

/**
 * Hook: Get free spins data (re-renders on change)
 *
 * Note: activatedSpins is returned as the raw Map to avoid creating new
 * object references on every render. Convert with Object.fromEntries()
 * in your component using useMemo if needed.
 */
export function useFreeSpinsData() {
  return useFreeSpinsStore(
    useShallow((state) => ({
      currentOffer: state.currentOffer,
      hasFreeSpins: state.currentOffer !== null,
      activatedSpins: state.activatedSpins,
    })),
  )
}

/**
 * Hook: Get free spins actions (never re-renders)
 */
export function useFreeSpinsActions() {
  return useFreeSpinsStore(
    useShallow((state) => ({
      setOffer: state.setOffer,
      grantSpins: state.grantSpins,
      activateOffer: state.activateOffer,
      dismissOffer: state.dismissOffer,
      consumeSpin: state.consumeSpin,
      reset: state.reset,
    })),
  )
}

/**
 * Hook: Get remaining spins for a specific game
 */
export function useRemainingSpins(gameCode: string): number {
  return useFreeSpinsStore((state) => state.activatedSpins.get(gameCode) ?? 0)
}
