import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import {
  isProfileShowcaseId,
  isProfileShowcaseSupportedBrand,
  type ProfileShowcaseId,
} from '@/app/data/prototypes/profileShowcase'

interface ProfileShowcaseState {
  selectedByBrand: Partial<Record<BrandId, ProfileShowcaseId>>
  selectedAtByBrand: Partial<Record<BrandId, string>>
}

interface ProfileShowcaseActions {
  selectShowcase: (brandId: BrandId, id: ProfileShowcaseId, now?: Date) => void
  reset: () => void
}

type ProfileShowcaseStore = ProfileShowcaseState & ProfileShowcaseActions

const INITIAL_STATE: ProfileShowcaseState = {
  selectedByBrand: {},
  selectedAtByBrand: {},
}

/** Persists the player-selected profile showcase loadout per supported brand. */
export const useProfileShowcaseStore = create<ProfileShowcaseStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      selectShowcase: (brandId, id, now = new Date()) => {
        if (!isProfileShowcaseSupportedBrand(brandId) || !isProfileShowcaseId(id)) return

        set((state) => ({
          selectedByBrand: {
            ...state.selectedByBrand,
            [brandId]: id,
          },
          selectedAtByBrand: {
            ...state.selectedAtByBrand,
            [brandId]: now.toISOString(),
          },
        }))
      },

      reset: () => {
        set(INITIAL_STATE)
      },
    }),
    {
      name: 'profile-showcase-state',
      version: 1,
      partialize: (state) => ({
        selectedByBrand: state.selectedByBrand,
        selectedAtByBrand: state.selectedAtByBrand,
      }),
    },
  ),
)

/** Reads selected profile showcase for one brand. */
export function useProfileShowcaseForBrand(brandId: BrandId) {
  return useProfileShowcaseStore(
    useShallow((state) => ({
      selectedId: state.selectedByBrand[brandId] ?? null,
      selectedAt: state.selectedAtByBrand[brandId] ?? null,
    })),
  )
}

/** Returns stable profile-showcase store actions. */
export function useProfileShowcaseActions() {
  return useProfileShowcaseStore(
    useShallow((state) => ({
      selectShowcase: state.selectShowcase,
      reset: state.reset,
    })),
  )
}
