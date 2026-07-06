import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import type { PersonalInfo } from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'
import type { SharedBrandId } from '@/shared/gamification/achievements'
import type { AccountTargetSection } from '../lib/profileLogic'

export type NewProfileTab = 'me' | 'account'

export interface AchievementRequirement {
  id: string
  label: string
  complete: boolean
  targetSection?: AccountTargetSection
}

export type AchievementState = 'locked' | 'in_progress' | 'tiered' | 'completed'

export interface AchievementItem {
  id: string
  title: string
  subtitle: string
  state: AchievementState
  description: string
  imageSrc?: string
  currentTier?: number
  maxTier?: number
  progressCurrent?: number
  progressTarget?: number
  progressUnit?: string
  earnedDate?: string
  requirements?: ReadonlyArray<AchievementRequirement>
}

export interface MediaEntry {
  code: string
  title: string
  supplierCode: string
  tags?: string[]
}

export interface CreatorEntry {
  creatorCode: string
  displayName: string
  handle: string
  avatarImageUrl: string
  live: boolean
  startAt?: number
  isFollowing?: boolean
}

export interface BlockedUser {
  id: string
  username: string
}

export const INITIAL_BLOCKED_USERS: BlockedUser[] = [
  { id: 'u1', username: 'ToxicTroll99' },
  { id: 'u2', username: 'SpamKing_2025' },
  { id: 'u3', username: 'xX_CheatMaster_Xx' },
  { id: 'u4', username: 'AnnoyingBot3000' },
  { id: 'u5', username: 'RudeGamer42' },
  { id: 'u6', username: 'ChatFlooder' },
]

export const USERNAME_STORAGE_KEY = 'mock-new-profile-username'
export const COMM_PREFS_STORAGE_KEY = 'mock-new-profile-communication-prefs'

export const MOCK_USER = {
  accountId: 'playfame/demo-user-12345',
  personalInfo: {
    firstName: 'Demo',
    lastName: 'User',
    email: 'demo@playfame.com',
    dateOfBirth: '01/15/1990',
    phone: '+1 (555) 123-4567',
    address: '123 Demo Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    country: 'United States',
  } satisfies PersonalInfo,
  communicationPrefs: {
    email: true,
    push: true,
    sms: false,
  } satisfies CommunicationPreferences,
  hasPassword: true,
  accountCreatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
}

export type MockNewProfileUser = typeof MOCK_USER

export const MOCK_NEW_PROFILE_USERS_BY_BRAND: Record<SharedBrandId, MockNewProfileUser> = {
  playfame: MOCK_USER,
  megabonanza: {
    ...MOCK_USER,
    accountId: 'megabonanza/mb-67890',
    personalInfo: {
      firstName: 'Maya',
      lastName: 'Reyes',
      email: 'maya.reyes@example.com',
      dateOfBirth: '01/15/1990',
      phone: '+1 (619) 555-0199',
      address: '456 Casino Blvd',
      city: 'Las Vegas',
      state: 'NV',
      zipCode: '89101',
      country: 'United States',
    },
  },
  jackpota: {
    ...MOCK_USER,
    accountId: 'jackpota/jp-24680',
    personalInfo: {
      firstName: 'Jordan',
      lastName: 'Blake',
      email: 'jordan.blake@example.com',
      dateOfBirth: '01/15/1990',
      phone: '+1 (619) 555-0177',
      address: '777 Jackpot Ave',
      city: 'Atlantic City',
      state: 'NJ',
      zipCode: '08401',
      country: 'United States',
    },
  },
  spindoo: {
    ...MOCK_USER,
    accountId: 'spindoo/spin-13579',
    personalInfo: {
      firstName: 'Sofia',
      lastName: 'Calder',
      email: 'sofia.calder@example.com',
      dateOfBirth: '01/15/1990',
      phone: '+1 (619) 555-0115',
      address: '88 Spin Street',
      city: 'Las Vegas',
      state: 'NV',
      zipCode: '89109',
      country: 'United States',
    },
  },
  ace: {
    ...MOCK_USER,
    accountId: 'ace/ace-97531',
    personalInfo: {
      firstName: 'Ava',
      lastName: 'Sterling',
      email: 'ava.sterling@example.com',
      dateOfBirth: '01/15/1990',
      phone: '+1 (619) 555-0164',
      address: '100 Ace Drive',
      city: 'Las Vegas',
      state: 'NV',
      zipCode: '89119',
      country: 'United States',
    },
  },
}

/** Returns the brand-specific mock account data used by the new profile prototype. */
export function getMockNewProfileUser(brandId: string): MockNewProfileUser {
  return brandId in MOCK_NEW_PROFILE_USERS_BY_BRAND
    ? MOCK_NEW_PROFILE_USERS_BY_BRAND[brandId as SharedBrandId]
    : MOCK_USER
}

export interface PublicProfileData {
  username: string
  accountCreatedAt: string
  avatarSrc: string
  loyaltyLevelName: string | null
  loyaltyLevelIcon: string | null
  kycVerified: boolean
  emailVerified: boolean
  hasPlayedGames: boolean
  loyaltyRank: number | null
  oauthLinked: boolean
  isInfluencer: boolean
  newsletterSubscribed: boolean
}

export const OTHER_USER_PROFILE: Omit<PublicProfileData, 'loyaltyLevelName' | 'loyaltyLevelIcon'> = {
  username: 'StaceySlots',
  accountCreatedAt: '2020-08-05T00:00:00.000Z',
  avatarSrc: '/assets/images/creators/staceyslots.jpg',
  kycVerified: true,
  emailVerified: true,
  hasPlayedGames: true,
  loyaltyRank: 6,
  oauthLinked: true,
  isInfluencer: true,
  newsletterSubscribed: false,
}

export const ACCOUNT_TABS = [
  { id: 'me', label: 'Me' },
  { id: 'account', label: 'Account' },
] as const

export const CREATOR_IMAGE_FALLBACK = '/assets/images/creators/profile-avatar.webp'

export const ACHIEVEMENT_DISPLAY_COUNT = 16
export const MAX_OTHER_USER_ROW_ITEMS = 16
export const MAX_DOCUMENT_UPLOADS = 15
export const PAYMENT_METHOD_OPTIONS = ['Visa •••• 4242', 'Mastercard •••• 2001']

export const achievementAssetModules = import.meta.glob<string>(
  '/public/assets/images/achievements/*.{png,jpg,jpeg,webp,svg,avif}',
  {
    eager: true,
    import: 'default',
  },
)
