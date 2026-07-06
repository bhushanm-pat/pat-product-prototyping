import { useMemo } from 'react'
import {
  findAvatarCatalogEntry,
  getActiveAvatarSetConfigs,
  getAvailableAvatarSetConfigs,
  getAvatarCatalogEntries,
  getDefaultAvatarCatalogEntry,
  useAvatarPacks,
  type AvatarSetConfig,
  type AvatarUnlockMode,
} from '@/shared/gamification/avatarCatalog'
import { DEMO_PLAYER_ID, useGrantedAvatarIds } from '@/shared/gamification/avatarGrants'

export interface AvatarOption {
  id: string
  label: string
  src: string
  locked?: boolean
  unlockMode?: AvatarUnlockMode
  unlockLabel?: string
  rewardCode?: string | null
}

export interface AvatarSet {
  id: string
  label: string
  options: readonly AvatarOption[]
}

const defaultAvatar = getDefaultAvatarCatalogEntry()

export const DEFAULT_AVATAR_ID = defaultAvatar.id
export const DEFAULT_AVATAR_SRC = defaultAvatar.src
export const LEGACY_DEFAULT_AVATAR_IDS = ['ginger-happy', 'guy-happy', 'alien-happy'] as const

const UNLOCK_LABEL_BY_MODE: Record<AvatarUnlockMode, string> = {
  free: 'Available',
  locked: 'Locked',
  reward: 'Unlock from rewards',
  achievement: 'Unlock from achievements',
}

function catalogEntryToOption(
  entry: ReturnType<typeof getAvatarCatalogEntries>[number],
  unlockedAvatarIds: ReadonlySet<string>,
): AvatarOption {
  const isUnlocked = entry.unlockMode === 'free' || unlockedAvatarIds.has(entry.id)
  return {
    id: entry.id,
    label: entry.label,
    src: entry.src,
    unlockMode: entry.unlockMode,
    unlockLabel: UNLOCK_LABEL_BY_MODE[entry.unlockMode],
    rewardCode: entry.rewardCode,
    locked: !isUnlocked,
  }
}

function uploadSetFromOptions(uploadedOptions: readonly AvatarOption[]): AvatarSet | null {
  if (uploadedOptions.length === 0) return null
  return {
    id: 'uploaded-avatars',
    label: 'Uploaded Avatars',
    options: uploadedOptions.map((option) => ({
      ...option,
      unlockMode: 'free',
      unlockLabel: 'Uploaded',
      locked: false,
      rewardCode: null,
    })),
  }
}

export const PREDEFINED_AVATAR_SETS: readonly AvatarSet[] = getActiveAvatarSetConfigs().map((set) => ({
  id: set.code,
  label: set.name,
  options: set.avatars.map((entry) => catalogEntryToOption(entry, new Set<string>())),
}))

/**
 * Builds picker-ready avatar sets from catalog entries plus player uploads and
 * unlock state.
 *
 * @param uploadedOptions - Player-uploaded avatars to append as their own set.
 * @param unlockedAvatarIds - Avatar ids the player has unlocked.
 * @param sourceSets - Packs to draw from; defaults to the availability-gated
 *   packs (only those past their `availableFrom` datetime).
 */
export function buildAvatarSets(
  uploadedOptions: readonly AvatarOption[] = [],
  unlockedAvatarIds: readonly string[] = [],
  sourceSets: readonly AvatarSetConfig[] = getAvailableAvatarSetConfigs(),
): AvatarSet[] {
  const unlockedSet = new Set(unlockedAvatarIds)
  const catalogSets = sourceSets.map((set) => ({
    id: set.code,
    label: set.name,
    options: set.avatars.map((entry) => catalogEntryToOption(entry, unlockedSet)),
  }))
  const uploadSet = uploadSetFromOptions(uploadedOptions)
  return uploadSet === null ? catalogSets : [...catalogSets, uploadSet]
}

/**
 * Reactive picker hook: availability-gated avatar sets plus player uploads.
 * Subscribes to the shared avatar-pack store so backoffice edits and newly
 * available packs appear without a manual refresh.
 *
 * @param uploadedOptions - Player-uploaded avatars.
 * @param unlockedAvatarIds - Avatar ids the player has unlocked.
 * @returns Picker-ready avatar sets.
 */
export function useAvailableAvatarSets(
  uploadedOptions: readonly AvatarOption[] = [],
  unlockedAvatarIds: readonly string[] = [],
): AvatarSet[] {
  const packs = useAvatarPacks()
  const granted = useGrantedAvatarIds(DEMO_PLAYER_ID)
  return useMemo(() => {
    const now = Date.now()
    const available = packs.filter((pack) => pack.status === 'active' && new Date(pack.availableFrom).getTime() <= now)
    return buildAvatarSets(uploadedOptions, [...unlockedAvatarIds, ...granted], available)
  }, [packs, granted, uploadedOptions, unlockedAvatarIds])
}

/**
 * Reactive resolution hook: builds sets from EVERY pack (including retired and
 * not-yet-available), so an avatar a player already selected or owns keeps
 * rendering even after its pack leaves the picker. Use this to resolve the
 * current avatar for display; use {@link useAvailableAvatarSets} for the picker.
 *
 * @param uploadedOptions - Player-uploaded avatars.
 * @param unlockedAvatarIds - Avatar ids the player has unlocked/owns.
 * @returns Resolution-ready avatar sets across the whole catalog.
 */
export function useResolvableAvatarSets(
  uploadedOptions: readonly AvatarOption[] = [],
  unlockedAvatarIds: readonly string[] = [],
): AvatarSet[] {
  const packs = useAvatarPacks()
  const granted = useGrantedAvatarIds(DEMO_PLAYER_ID)
  return useMemo(
    () => buildAvatarSets(uploadedOptions, [...unlockedAvatarIds, ...granted], packs),
    [packs, granted, uploadedOptions, unlockedAvatarIds],
  )
}

/** Finds an avatar option inside picker-ready avatar sets. */
export function findAvatarOptionById(avatarSets: readonly AvatarSet[], avatarId: string): AvatarOption | null {
  for (const avatarSet of avatarSets) {
    const match = avatarSet.options.find((option) => option.id === avatarId)
    if (match !== undefined) return match
  }
  return null
}

/** Checks whether a player may select an avatar id from catalog or uploaded options. */
export function isSelectableAvatarId(avatarId: string, unlockedAvatarIds: readonly string[] = []): boolean {
  const entry = findAvatarCatalogEntry(avatarId)
  if (entry === null) return true
  return entry.unlockMode === 'free' || unlockedAvatarIds.includes(avatarId)
}
