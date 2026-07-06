import type { AccountProfile } from '@/backoffice/data/account/accountTypes'

export const CREATOR_LEVELS = [
  { priority: 1, name: 'BRONZE' },
  { priority: 2, name: 'SILVER' },
  { priority: 3, name: 'GOLD' },
  { priority: 4, name: 'PLATINUM' },
  { priority: 5, name: 'DIAMOND' },
]

export interface CreatorFormData {
  handle: string
  displayName: string
  description: string
  affiliateId: string
  rate: number
  flatFee: number
  dealId: number
  levelPriority: number
  landingUrl: string
  chatGroupCode: string
  visible: boolean
  creatorTag: boolean
  active: boolean
  creatorDummyFundsTag: boolean
  streamingAllowed: boolean
  chatEnabled: boolean
  avatarImageUrl: string
  bannerImageUrl: string
  modified_at: string | null
}

/**
 * Builds the Account Creator form fixture from profile data.
 */
export const buildCreatorFormData = (profile: AccountProfile): CreatorFormData => ({
  handle: `@${profile.displayName.toLowerCase().replace(/\s+/g, '_')}`,
  displayName: profile.displayName,
  description: 'Content creator and streaming enthusiast. Sharing the best gaming moments!',
  affiliateId: `AFF-${profile.id}-CX`,
  rate: 15.5,
  flatFee: 500.0,
  dealId: 12345,
  levelPriority: 3,
  landingUrl: `/${profile.displayName.toLowerCase().replace(/\s+/g, '-')}-hub`,
  chatGroupCode: `GRP-${profile.id}`,
  visible: true,
  creatorTag: true,
  active: true,
  creatorDummyFundsTag: false,
  streamingAllowed: true,
  chatEnabled: true,
  avatarImageUrl: `https://cdn.playfame.com/creators/${profile.id}/avatar.webp`,
  bannerImageUrl: `https://cdn.playfame.com/creators/${profile.id}/banner.webp`,
  modified_at: '2025-01-15T10:30:00Z',
})

/**
 * Builds creator priority select options.
 */
export const getCreatorLevelOptions = (): Array<{ value: string; label: string }> =>
  CREATOR_LEVELS.map((level) => ({
    value: String(level.priority),
    label: level.name.charAt(0) + level.name.slice(1).toLowerCase(),
  }))

/**
 * Checks whether a creator role already exists for the account.
 */
export const hasExistingCreator = (data: CreatorFormData): boolean => Boolean(data.handle)

/**
 * Checks whether creator image reset controls should be visible.
 */
export const hasCreatorImages = (data: CreatorFormData): boolean =>
  Boolean(data.avatarImageUrl) || Boolean(data.bannerImageUrl)

/**
 * Formats the creator modification timestamp.
 */
export const formatCreatorModifiedAt = (modifiedAt: string | null): string =>
  modifiedAt
    ? new Date(modifiedAt).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Never'
