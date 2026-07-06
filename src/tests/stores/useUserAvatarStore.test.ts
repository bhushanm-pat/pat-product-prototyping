import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_AVATAR_ID } from '@/app/data/userAvatarPresets'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'

const STORAGE_KEY = 'playfame-user-avatar'

describe('useUserAvatarStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useUserAvatarStore.getState().resetAvatarState()
  })

  it('starts with predefined default avatar selected', () => {
    expect(useUserAvatarStore.getState().selectedAvatarId).toBe(DEFAULT_AVATAR_ID)
    expect(useUserAvatarStore.getState().uploadedAvatars).toHaveLength(0)
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual([])
  })

  it('adds uploaded avatar entries and returns a generated id', () => {
    const createdId = useUserAvatarStore.getState().addUploadedAvatar({
      label: 'My Upload',
      src: 'data:image/png;base64,abc123',
    })

    const state = useUserAvatarStore.getState()
    expect(createdId.startsWith('uploaded-')).toBe(true)
    expect(state.uploadedAvatars).toHaveLength(1)
    expect(state.uploadedAvatars[0]?.id).toBe(createdId)
    expect(state.uploadedAvatars[0]?.label).toBe('My Upload')
  })

  it('updates selected avatar id for uploaded avatars', () => {
    const createdId = useUserAvatarStore.getState().addUploadedAvatar({
      label: 'Uploaded Selectable',
      src: 'data:image/png;base64,selectable',
    })

    useUserAvatarStore.getState().setSelectedAvatar(createdId)

    expect(useUserAvatarStore.getState().selectedAvatarId).toBe(createdId)
  })

  it('falls back to default when selecting a locked catalog avatar', () => {
    useUserAvatarStore.getState().setSelectedAvatar('guy-grin-00001')

    expect(useUserAvatarStore.getState().selectedAvatarId).toBe(DEFAULT_AVATAR_ID)
  })

  it('selects catalog avatars after unlocking them', () => {
    expect(useUserAvatarStore.getState().unlockAvatar('guy-grin-00001')).toBe(true)
    expect(useUserAvatarStore.getState().unlockAvatar('guy-grin-00001')).toBe(false)

    useUserAvatarStore.getState().setSelectedAvatar('guy-grin-00001')

    expect(useUserAvatarStore.getState().selectedAvatarId).toBe('guy-grin-00001')
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual(['guy-grin-00001'])
  })

  it('grandfathers a free catalog avatar into the owned ledger on select', () => {
    useUserAvatarStore.getState().setSelectedAvatar('guy-happy-00001')

    const state = useUserAvatarStore.getState()
    expect(state.selectedAvatarId).toBe('guy-happy-00001')
    // Recorded as owned so a later lock/retire cannot revoke it.
    expect(state.unlockedAvatarIds).toContain('guy-happy-00001')
  })

  it('does not record uploaded avatars in the owned ledger', () => {
    const uploadedId = useUserAvatarStore.getState().addUploadedAvatar({
      label: 'Upload',
      src: 'data:image/png;base64,owned',
    })
    useUserAvatarStore.getState().setSelectedAvatar(uploadedId)

    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual([])
  })

  it('persists selected avatar and uploaded avatars to localStorage', () => {
    const uploadedId = useUserAvatarStore.getState().addUploadedAvatar({
      label: 'Persisted Upload',
      src: 'data:image/png;base64,persisted',
    })
    useUserAvatarStore.getState().setSelectedAvatar(uploadedId)

    const rawStorage = window.localStorage.getItem(STORAGE_KEY)
    const persisted = JSON.parse(rawStorage ?? '{}') as {
      state?: { selectedAvatarId?: string; uploadedAvatars?: Array<{ id: string }>; unlockedAvatarIds?: string[] }
    }

    expect(persisted.state?.selectedAvatarId).toBe(uploadedId)
    expect(persisted.state?.uploadedAvatars?.[0]?.id).toBe(uploadedId)
    expect(persisted.state?.unlockedAvatarIds).toEqual([])
  })
})
