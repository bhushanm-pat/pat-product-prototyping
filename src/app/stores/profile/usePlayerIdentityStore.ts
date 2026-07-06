import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import { DEFAULT_NICKNAMES_BY_BRAND } from '@/shared/gamification/profileIdentity'

interface PlayerIdentityState {
  nicknamesByBrand: Partial<Record<BrandId, string>>
}

interface PlayerIdentityActions {
  setNickname: (brandId: BrandId, nickname: string) => void
  reset: () => void
}

type PlayerIdentityStore = PlayerIdentityState & PlayerIdentityActions

const INITIAL_STATE: PlayerIdentityState = {
  nicknamesByBrand: {},
}

/**
 * Returns configured fallback nickname for a brand.
 */
export function getDefaultNickname(brandId: BrandId): string {
  return DEFAULT_NICKNAMES_BY_BRAND[brandId]
}

/**
 * Resolves saved nickname or configured brand default.
 */
export function resolvePlayerNickname(nicknamesByBrand: Partial<Record<BrandId, string>>, brandId: BrandId): string {
  const nickname = nicknamesByBrand[brandId]?.trim()
  return nickname && nickname.length > 0 ? nickname : getDefaultNickname(brandId)
}

/**
 * Account identity store shared by brand profile surfaces.
 */
export const usePlayerIdentityStore = create<PlayerIdentityStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setNickname: (brandId, nickname) => {
        const trimmed = nickname.trim()
        set((state) => ({
          nicknamesByBrand: {
            ...state.nicknamesByBrand,
            [brandId]: trimmed.length > 0 ? trimmed : getDefaultNickname(brandId),
          },
        }))
      },

      reset: () => {
        set(INITIAL_STATE)
      },
    }),
    {
      name: 'player-identity-state',
      version: 1,
      partialize: (state) => ({ nicknamesByBrand: state.nicknamesByBrand }),
    },
  ),
)

/**
 * Reads resolved player identity data for one brand.
 */
export function usePlayerIdentityForBrand(brandId: BrandId) {
  return usePlayerIdentityStore(
    useShallow((state) => ({
      nickname: resolvePlayerNickname(state.nicknamesByBrand, brandId),
      defaultNickname: getDefaultNickname(brandId),
    })),
  )
}

/**
 * Returns stable player identity actions.
 */
export function usePlayerIdentityActions() {
  return usePlayerIdentityStore(
    useShallow((state) => ({
      setNickname: state.setNickname,
      reset: state.reset,
    })),
  )
}
