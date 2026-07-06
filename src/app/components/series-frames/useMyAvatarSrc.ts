import { useMemo } from 'react'
import {
  DEFAULT_AVATAR_ID,
  DEFAULT_AVATAR_SRC,
  findAvatarOptionById,
  useResolvableAvatarSets,
  type AvatarOption,
} from '@/app/data/userAvatarPresets'
import { useUserAvatarData } from '@/app/stores/features/useUserAvatarStore'

/**
 * Resolves the player's selected avatar to an image source
 * (same composition as AvatarEdit: presets + uploads, default fallback).
 *
 * @returns The avatar image src for the current player.
 */
export function useMyAvatarSrc(): string {
  const { selectedAvatarId, uploadedAvatars, unlockedAvatarIds } = useUserAvatarData()

  const uploadedOptions = useMemo<AvatarOption[]>(
    () => uploadedAvatars.map((avatar) => ({ id: avatar.id, label: avatar.label, src: avatar.src })),
    [uploadedAvatars],
  )
  const sets = useResolvableAvatarSets(uploadedOptions, unlockedAvatarIds)

  return useMemo(() => {
    const option = findAvatarOptionById(sets, selectedAvatarId) ?? findAvatarOptionById(sets, DEFAULT_AVATAR_ID)
    const selectableOption = option?.locked ? findAvatarOptionById(sets, DEFAULT_AVATAR_ID) : option
    return selectableOption?.src ?? DEFAULT_AVATAR_SRC
  }, [sets, selectedAvatarId])
}
