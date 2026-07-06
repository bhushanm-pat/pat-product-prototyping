/**
 * Per-player avatar grants — the shared ledger of which Locked avatars have been
 * unlocked for which player.
 *
 * Both the backoffice (operator unlock in account settings) and the app picker
 * read/write this store, so a grant made in the backoffice (or, in production,
 * by the Bloomreach external API) immediately makes the avatar selectable in the
 * app. Grants are additive and never removed by catalog changes.
 *
 * Mock note: the app runs as a single demo player ({@link DEMO_PLAYER_ID}); the
 * backoffice account page operates on that same id so unlocks reflect live.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/** The demo player the mock app runs as, and the default account the backoffice edits. */
export const DEMO_PLAYER_ID = 'megabonanza/mb-67890'

interface AvatarGrantState {
  /** Player id -> avatar ids unlocked for that player. */
  grantsByUser: Record<string, string[]>
}

interface AvatarGrantActions {
  /** Adds avatar ids to each listed player's unlocked set (additive, deduped). */
  grantAvatars: (userIds: readonly string[], avatarIds: readonly string[]) => void
  /** Removes a single avatar grant from a player (backoffice convenience). */
  revokeAvatar: (userId: string, avatarId: string) => void
  /** Clears all grants (test cleanup). */
  reset: () => void
}

type AvatarGrantStore = AvatarGrantState & AvatarGrantActions

/** Shared per-player avatar-grant store, read by the app picker and the backoffice. */
export const useAvatarGrantStore = create<AvatarGrantStore>((set) => ({
  grantsByUser: {},

  grantAvatars: (userIds, avatarIds) => {
    if (userIds.length === 0 || avatarIds.length === 0) return
    set((state) => {
      const grantsByUser = { ...state.grantsByUser }
      for (const userId of userIds) {
        const current = grantsByUser[userId] ?? []
        const merged = new Set([...current, ...avatarIds])
        grantsByUser[userId] = Array.from(merged)
      }
      return { grantsByUser }
    })
  },

  revokeAvatar: (userId, avatarId) => {
    set((state) => {
      const current = state.grantsByUser[userId]
      if (current === undefined || !current.includes(avatarId)) return state
      return {
        grantsByUser: { ...state.grantsByUser, [userId]: current.filter((id) => id !== avatarId) },
      }
    })
  },

  reset: () => {
    set({ grantsByUser: {} })
  },
}))

/** Returns the avatar ids unlocked for a player (non-reactive). */
export function getGrantedAvatarIds(userId: string): string[] {
  return useAvatarGrantStore.getState().grantsByUser[userId] ?? []
}

/** Reactive hook: the avatar ids unlocked for a player. */
export function useGrantedAvatarIds(userId: string): string[] {
  return useAvatarGrantStore(useShallow((state) => state.grantsByUser[userId] ?? []))
}

/** Reactive hook: backoffice grant/revoke actions. */
export function useAvatarGrantActions() {
  return useAvatarGrantStore(
    useShallow((state) => ({ grantAvatars: state.grantAvatars, revokeAvatar: state.revokeAvatar })),
  )
}
