import type { BadgeModel } from '@/backoffice/components/ui/Badge'
import type { AvatarSetConfig } from '@/shared/gamification/avatarCatalog'

export type AccountAvatarGrantBadgeModel = BadgeModel<'success' | 'secondary'>

export interface AccountLockedAvatarRow {
  id: string
  label: string
  src: string
  packName: string
  isUnlocked: boolean
  status: AccountAvatarGrantBadgeModel
}

/**
 * Returns the Account Avatars grant-state badge model.
 */
export const getAccountAvatarGrantBadge = (isUnlocked: boolean): AccountAvatarGrantBadgeModel =>
  isUnlocked ? { label: 'Unlocked', variant: 'success' } : { label: 'Locked', variant: 'secondary' }

/**
 * Builds display rows for locked account avatars and their grant state.
 */
export const getAccountLockedAvatarRows = (
  packs: readonly AvatarSetConfig[],
  grantedAvatarIds: readonly string[],
): AccountLockedAvatarRow[] => {
  const granted = new Set(grantedAvatarIds)

  return packs.flatMap((pack) =>
    pack.avatars
      .filter((avatar) => avatar.unlockMode === 'locked')
      .map((avatar) => {
        const isUnlocked = granted.has(avatar.id)

        return {
          id: avatar.id,
          label: avatar.label,
          src: avatar.src,
          packName: pack.name,
          isUnlocked,
          status: getAccountAvatarGrantBadge(isUnlocked),
        }
      }),
  )
}
