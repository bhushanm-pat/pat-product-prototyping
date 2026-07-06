import { findAvatarCatalogEntry, getRewardAvatarIds } from '@/shared/gamification/avatarCatalog'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'

export interface AvatarRewardLike {
  type: string
  avatarId?: string
}

const fallbackRewardAvatarId = getRewardAvatarIds()[0] ?? null

/** Normalizes an avatar reward id to a configured catalog avatar. */
export function normalizeAvatarRewardId(avatarId: string | undefined): string | null {
  if (avatarId !== undefined && findAvatarCatalogEntry(avatarId) !== null) return avatarId
  return fallbackRewardAvatarId
}

/** Formats an avatar reward label from the shared avatar catalog. */
export function formatAvatarRewardLabel(avatarId: string | undefined): string {
  const normalized = normalizeAvatarRewardId(avatarId)
  if (normalized === null) return 'Avatar'
  return findAvatarCatalogEntry(normalized)?.label ?? 'Avatar'
}

/** Routes avatar rewards into the profile avatar unlock store. */
export function routeAvatarRewards(rewards: readonly AvatarRewardLike[]): number {
  const avatarRewards = rewards.filter((reward) => reward.type === 'AVATAR' || reward.type === 'avatar')
  let routedCount = 0

  for (const reward of avatarRewards) {
    const avatarId = normalizeAvatarRewardId(reward.avatarId)
    if (avatarId === null) continue
    if (useUserAvatarStore.getState().unlockAvatar(avatarId)) {
      routedCount += 1
    }
  }

  return routedCount
}
