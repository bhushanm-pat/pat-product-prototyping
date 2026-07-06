/**
 * Profile Deep-Link Store
 *
 * Owns profile deep-link intent applied from URL parameters (`section`, `guest`).
 * The url-sync applier writes parsed params here; brand profile surfaces and the
 * prototype profile read from this store instead of parsing the URL ad hoc.
 *
 * `requestedSection` holds the raw (registry-parsed) `section` value so callers
 * can distinguish "a section was requested" (presence) from "a valid section was
 * requested" (validated). Presence routes brand profile pages to the Account
 * tab; consumers that need a concrete section validate the value themselves.
 *
 * @module app/stores/profile/useProfileDeepLinkStore
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface ProfileDeepLinkState {
  /** Raw requested account section from the URL `section` param, or null when absent. */
  requestedSection: string | null
  /** True when the URL `guest` param requested logged-out (guest) profile view. */
  isGuest: boolean
}

interface ProfileDeepLinkActions {
  setRequestedSection: (section: string | null) => void
  setGuest: (isGuest: boolean) => void
  reset: () => void
}

type ProfileDeepLinkStore = ProfileDeepLinkState & ProfileDeepLinkActions

const INITIAL_STATE: ProfileDeepLinkState = {
  requestedSection: null,
  isGuest: false,
}

/**
 * Holds profile deep-link intent applied from URL parameters.
 */
export const useProfileDeepLinkStore = create<ProfileDeepLinkStore>((set) => ({
  ...INITIAL_STATE,

  setRequestedSection: (requestedSection) => {
    set({ requestedSection })
  },
  setGuest: (isGuest) => {
    set({ isGuest })
  },
  reset: () => {
    set(INITIAL_STATE)
  },
}))

/**
 * Reads profile deep-link state for consuming profile surfaces.
 */
export function useProfileDeepLinkData() {
  return useProfileDeepLinkStore(
    useShallow((state) => ({
      requestedSection: state.requestedSection,
      isGuest: state.isGuest,
    })),
  )
}

/**
 * Returns stable profile deep-link actions.
 */
export function useProfileDeepLinkActions() {
  return useProfileDeepLinkStore(
    useShallow((state) => ({
      setRequestedSection: state.setRequestedSection,
      setGuest: state.setGuest,
      reset: state.reset,
    })),
  )
}
