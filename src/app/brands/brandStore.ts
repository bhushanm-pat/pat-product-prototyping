/**
 * Brand Store
 *
 * Zustand store for active brand selection.
 * Persisted to localStorage so brand survives page reloads.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from './_types'
import { DEFAULT_BRAND_ID } from './_registry'

/** Brand store state. */
interface BrandStoreState {
  activeBrandId: BrandId
  setBrand: (id: BrandId) => void
}

/**
 * Provides the use Brand Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useBrandStore = create<BrandStoreState>()(
  persist(
    (set) => ({
      activeBrandId: DEFAULT_BRAND_ID,
      setBrand: (id) => {
        set({ activeBrandId: id })
      },
    }),
    { name: 'playfame-active-brand' },
  ),
)

/**
 * Hook to get brand store state and actions.
 */
export function useBrandSelection() {
  return useBrandStore(
    useShallow((s) => ({
      activeBrandId: s.activeBrandId,
      setBrand: s.setBrand,
    })),
  )
}
