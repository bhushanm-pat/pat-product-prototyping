/**
 * Dropdown Store for Demo UI
 * Coordinates dropdown menu state globally.
 */

import { create } from 'zustand'

interface DropdownStore {
  openDropdownId: string | null
  openDropdown: (id: string) => void
  closeDropdown: (id?: string) => void
  toggleDropdown: (id: string) => void
}

/**
 * Provides the use Dropdown Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useDropdownStore = create<DropdownStore>((set, get) => ({
  openDropdownId: null,

  openDropdown: (id) => {
    set({ openDropdownId: id })
  },

  closeDropdown: (id) => {
    const current = get().openDropdownId
    if (!id || current === id) {
      set({ openDropdownId: null })
    }
  },

  toggleDropdown: (id) => {
    const current = get().openDropdownId
    set({ openDropdownId: current === id ? null : id })
  },
}))
