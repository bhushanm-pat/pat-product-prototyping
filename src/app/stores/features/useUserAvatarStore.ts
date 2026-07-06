/**
 * User Avatar Store
 *
 * Persists owner avatar selection and custom uploaded avatars
 * for the PlayFame mock profile surfaces.
 */

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import {
  DEFAULT_AVATAR_ID,
  LEGACY_DEFAULT_AVATAR_IDS,
  isSelectableAvatarId,
  type AvatarOption,
} from '@/app/data/userAvatarPresets'
import { findAvatarCatalogEntry } from '@/shared/gamification/avatarCatalog'
import { DEMO_PLAYER_ID, getGrantedAvatarIds } from '@/shared/gamification/avatarGrants'
import { createTimestampId } from '@/shared/utils/ids'

export interface UploadedAvatarOption extends AvatarOption {
  createdAt: string
}

interface UserAvatarState {
  selectedAvatarId: string
  uploadedAvatars: UploadedAvatarOption[]
  unlockedAvatarIds: string[]
}

interface UserAvatarActions {
  setSelectedAvatar: (avatarId: string) => void
  addUploadedAvatar: (payload: { label: string; src: string }) => string
  unlockAvatar: (avatarId: string) => boolean
  unlockAvatars: (avatarIds: readonly string[]) => number
  resetAvatarState: () => void
}

type UserAvatarStore = UserAvatarState & UserAvatarActions

const INITIAL_STATE: UserAvatarState = {
  selectedAvatarId: DEFAULT_AVATAR_ID,
  uploadedAvatars: [],
  unlockedAvatarIds: [],
}

const MAX_UPLOADED_AVATARS = 12

function resolveStorage(): Storage {
  if (typeof window !== 'undefined') {
    const windowStorage = window.localStorage
    if (typeof windowStorage.getItem === 'function') {
      return windowStorage
    }
  }

  const globalStorageCandidate = (globalThis as { localStorage?: unknown }).localStorage
  if (globalStorageCandidate != null && typeof (globalStorageCandidate as Storage).getItem === 'function') {
    return globalStorageCandidate as Storage
  }

  return {
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined,
    clear: () => undefined,
    key: () => null,
    get length() {
      return 0
    },
  }
}

/**
 * Provides the use User Avatar Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useUserAvatarStore = create<UserAvatarStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setSelectedAvatar: (avatarId) => {
        set((state) => {
          // Selectable = free, locally unlocked (rewards), or granted to this
          // player in the shared grant ledger (backoffice / Bloomreach unlocks).
          const selectable = [...state.unlockedAvatarIds, ...getGrantedAvatarIds(DEMO_PLAYER_ID)]
          if (!isSelectableAvatarId(avatarId, selectable)) {
            return { selectedAvatarId: DEFAULT_AVATAR_ID }
          }
          // Grandfather catalog avatars: once a player selects one they own it,
          // so a later lock or pack retire never revokes it (append-only ledger).
          // Uploads are inherently the player's own and don't need recording.
          const isCatalogAvatar = findAvatarCatalogEntry(avatarId) !== null
          const shouldRecordOwnership = isCatalogAvatar && !state.unlockedAvatarIds.includes(avatarId)
          const unlockedAvatarIds = shouldRecordOwnership
            ? [...state.unlockedAvatarIds, avatarId]
            : state.unlockedAvatarIds
          return { selectedAvatarId: avatarId, unlockedAvatarIds }
        })
      },

      addUploadedAvatar: ({ label, src }) => {
        const avatarId = createTimestampId('uploaded')

        set((state) => ({
          uploadedAvatars: [
            {
              id: avatarId,
              label,
              src,
              createdAt: new Date().toISOString(),
            },
            ...state.uploadedAvatars,
          ].slice(0, MAX_UPLOADED_AVATARS),
        }))

        return avatarId
      },

      unlockAvatar: (avatarId) => {
        let didUnlock = false
        set((state) => {
          if (state.unlockedAvatarIds.includes(avatarId)) return state
          didUnlock = true
          return {
            unlockedAvatarIds: [...state.unlockedAvatarIds, avatarId],
          }
        })
        return didUnlock
      },

      unlockAvatars: (avatarIds) => {
        let unlockCount = 0
        set((state) => {
          const next = new Set(state.unlockedAvatarIds)
          for (const avatarId of avatarIds) {
            if (next.has(avatarId)) continue
            next.add(avatarId)
            unlockCount += 1
          }
          if (unlockCount === 0) return state
          return {
            unlockedAvatarIds: Array.from(next),
          }
        })
        return unlockCount
      },

      resetAvatarState: () => {
        set(INITIAL_STATE)
      },
    }),
    {
      name: 'playfame-user-avatar',
      version: 3,
      storage: createJSONStorage(resolveStorage),
      migrate: (persistedState) => {
        if (persistedState === null || typeof persistedState !== 'object') return persistedState
        const state = persistedState as Partial<UserAvatarState>
        const unlockedAvatarIds = Array.isArray(state.unlockedAvatarIds) ? state.unlockedAvatarIds : []
        return {
          ...state,
          unlockedAvatarIds,
          selectedAvatarId: LEGACY_DEFAULT_AVATAR_IDS.includes(state.selectedAvatarId as never)
            ? DEFAULT_AVATAR_ID
            : (state.selectedAvatarId ?? DEFAULT_AVATAR_ID),
        }
      },
      partialize: (state) => ({
        selectedAvatarId: state.selectedAvatarId,
        uploadedAvatars: state.uploadedAvatars,
        unlockedAvatarIds: state.unlockedAvatarIds,
      }),
    },
  ),
)

/**
 * Hook to read avatar state.
 */
export function useUserAvatarData() {
  return useUserAvatarStore(
    useShallow((state) => ({
      selectedAvatarId: state.selectedAvatarId,
      uploadedAvatars: state.uploadedAvatars,
      unlockedAvatarIds: state.unlockedAvatarIds,
    })),
  )
}

/**
 * Hook to access avatar actions.
 */
export function useUserAvatarActions() {
  return useUserAvatarStore(
    useShallow((state) => ({
      setSelectedAvatar: state.setSelectedAvatar,
      addUploadedAvatar: state.addUploadedAvatar,
      unlockAvatar: state.unlockAvatar,
      unlockAvatars: state.unlockAvatars,
      resetAvatarState: state.resetAvatarState,
    })),
  )
}
