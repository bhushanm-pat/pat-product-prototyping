import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import type { LobbyGame } from '@/app/data/getLobbyGames'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

export interface LastGameReentry {
  game: LobbyGame
  lineCount: number
  betPerLine: number
  totalBet: number
  spinsLeft: number
  spinCount: number
  lastWinAmount: number | null
  lastPlayedAt: number
  fueledAt: number | null
}

type LastGameReentryInput = Omit<LastGameReentry, 'lastPlayedAt' | 'fueledAt'>

interface LastGameReentryState {
  lastGamesByBrand: Partial<Record<BrandId, LastGameReentry>>
}

interface LastGameReentryActions {
  recordLastGame: (brandId: BrandId, lastGame: LastGameReentryInput) => void
  markFueled: (brandId: BrandId) => void
  clearLastGame: (brandId: BrandId) => void
  reset: () => void
}

type LastGameReentryStore = LastGameReentryState & LastGameReentryActions

const EMPTY_LAST_GAMES: Partial<Record<BrandId, LastGameReentry>> = {}

/** Returns whether the active brand uses the Last Game Re-entry prototype. */
export function isLastGameReentrySupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Calculates how many whole spins remain at the current bet setup. */
export function getSpinsLeft(balance: number, totalBet: number): number {
  if (!Number.isFinite(balance) || !Number.isFinite(totalBet) || totalBet <= 0) return 0
  return Math.max(0, Math.floor(balance / totalBet))
}

/** Stores last real game interaction by brand for the Last Game Re-entry lobby prototype. */
export const useLastGameReentryStore = create<LastGameReentryStore>()(
  persist(
    (set, get) => ({
      lastGamesByBrand: {},

      recordLastGame: (brandId, lastGame) => {
        if (!isLastGameReentrySupported(brandId)) return

        const previous = get().lastGamesByBrand[brandId]
        const fueledAt = previous?.game.code === lastGame.game.code ? (previous.fueledAt ?? null) : null

        set((state) => ({
          lastGamesByBrand: {
            ...state.lastGamesByBrand,
            [brandId]: {
              ...lastGame,
              lastPlayedAt: Date.now(),
              fueledAt,
            },
          },
        }))
      },

      markFueled: (brandId) => {
        const current = get().lastGamesByBrand[brandId]
        if (!current || !isLastGameReentrySupported(brandId)) return

        set((state) => ({
          lastGamesByBrand: {
            ...state.lastGamesByBrand,
            [brandId]: {
              ...current,
              fueledAt: Date.now(),
            },
          },
        }))
      },

      clearLastGame: (brandId) => {
        const remaining = Object.fromEntries(
          Object.entries(get().lastGamesByBrand).filter(([currentBrandId]) => currentBrandId !== brandId),
        ) as Partial<Record<BrandId, LastGameReentry>>
        set({ lastGamesByBrand: remaining })
      },

      reset: () => {
        set({ lastGamesByBrand: EMPTY_LAST_GAMES })
      },
    }),
    {
      name: 'last-game-reentry-state',
      partialize: (state) => ({ lastGamesByBrand: state.lastGamesByBrand }),
    },
  ),
)

/** Returns the latest recorded game for the active brand. */
export function useLastGameReentryForBrand(brandId: BrandId): LastGameReentry | null {
  return useLastGameReentryStore(useShallow((state) => state.lastGamesByBrand[brandId] ?? null))
}

/** Returns Last Game Re-entry actions. */
export function useLastGameReentryActions() {
  return useLastGameReentryStore(
    useShallow((state) => ({
      recordLastGame: state.recordLastGame,
      markFueled: state.markFueled,
      clearLastGame: state.clearLastGame,
      reset: state.reset,
    })),
  )
}
