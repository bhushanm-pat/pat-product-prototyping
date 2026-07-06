import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { getLobbyCategories } from '@/app/data/getLobbyGames'
import creatorsData from '@/app/data/creatorsData.json'
import type { StreamingCreatorInfo } from '@/app/types/creator'
import type { SharedBrandId } from '@/shared/gamification/achievements'
import { DEFAULT_NICKNAMES_BY_BRAND } from '@/shared/gamification/profileIdentity'
import { ACCOUNT_TARGET_SECTIONS, type AccountTargetSection } from '../lib/profileSections'
import {
  COMM_PREFS_STORAGE_KEY,
  CREATOR_IMAGE_FALLBACK,
  MOCK_USER,
  USERNAME_STORAGE_KEY,
  achievementAssetModules,
  type CreatorEntry,
  type MediaEntry,
} from './profileTypes'

/** Formats an ISO date string into a human-readable membership duration. */
export function formatMemberDuration(dateIso: string, now = new Date()): string {
  const value = new Date(dateIso)
  if (Number.isNaN(value.getTime())) {
    return 'Member'
  }

  const diffMs = now.getTime() - value.getTime()
  if (diffMs < 0) {
    return 'Member for 1 day'
  }

  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays < 30) return formatDayWeekDuration(diffDays)

  const diffMonths = (now.getFullYear() - value.getFullYear()) * 12 + (now.getMonth() - value.getMonth())
  return formatMonthYearDuration(diffMonths)
}

function formatDayWeekDuration(diffDays: number): string {
  if (diffDays < 1) return 'Member for 1 day'
  if (diffDays < 7) return `Member for ${String(diffDays)} day${diffDays === 1 ? '' : 's'}`
  if (diffDays < 14) return 'Member for 1 week'
  return `Member for ${String(Math.floor(diffDays / 7))} weeks`
}

function formatMonthYearDuration(diffMonths: number): string {
  if (diffMonths < 1) {
    return 'Member for 1 month'
  }
  if (diffMonths < 12) {
    return `Member for ${String(diffMonths)} month${diffMonths === 1 ? '' : 's'}`
  }

  const years = Math.floor(diffMonths / 12)
  return `Member for ${String(years)} year${years === 1 ? '' : 's'}`
}

export { computeProfileBadges, type Badge, type BadgeVariant, type ProfileBadgeInput } from './profileBadges'
export {
  buildOwnerAchievements,
  buildReadOnlyAchievements,
  formatEarnedDate,
  getModalButtonLabel,
  getModalStateBadgeLabel,
} from './profileAchievementModel'

const ACCOUNT_TARGET_SECTION_SET = new Set<AccountTargetSection>(ACCOUNT_TARGET_SECTIONS)

/** Checks if a value is a valid AccountTargetSection. */
export function isAccountTargetSection(value: string | null): value is AccountTargetSection {
  return value !== null && ACCOUNT_TARGET_SECTION_SET.has(value as AccountTargetSection)
}

const VERIFICATION_TAG_CLASSES = {
  required: 'verification-tag verification-tag--unverified',
  in_progress: 'verification-tag verification-tag--pending',
  verified: 'verification-tag verification-tag--verified',
} as const

/** Returns the CSS class name for a verification status tag. */
export function getVerificationTagClass(value: 'required' | 'in_progress' | 'verified') {
  return VERIFICATION_TAG_CLASSES[value]
}

/** Converts a snake_case or kebab-case provider string to Title Case. */
export function toProviderLabel(value: string): string {
  if (!value) return 'Provider'
  return value
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** Normalizes a Vite public asset path to a browser-resolvable path. */
export function normalizePublicAssetSrc(value: string): string {
  if (value.startsWith('/public/')) {
    return value.replace(/^\/public\//, '/')
  }

  const publicPathMarker = '/public/assets/images/'
  const publicPathIndex = value.indexOf(publicPathMarker)
  if (publicPathIndex >= 0) {
    return value.slice(publicPathIndex + '/public'.length)
  }

  return value
}

/** Returns a trimmed string or number as string, falling back to the provided default. */
export function toSafeText(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const trimmedValue = value.trim()
    if (trimmedValue.length > 0) {
      return trimmedValue
    }
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }

  return fallback
}

/** Returns sorted and optionally looped achievement badge image sources. */
export function getAchievementBadgeImageSources(limit: number): string[] {
  const discoveredSources = Object.entries(achievementAssetModules)
    .sort(([pathA], [pathB]) => pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: 'base' }))
    .map(([, source]) => normalizePublicAssetSrc(source))

  if (discoveredSources.length === 0 || limit <= 0) {
    return []
  }

  const selectedSources = discoveredSources.slice(0, limit)
  if (selectedSources.length === limit) {
    return selectedSources
  }

  const loopedSources = [...selectedSources]
  while (loopedSources.length < limit) {
    loopedSources.push(discoveredSources[loopedSources.length % discoveredSources.length] ?? '')
  }
  return loopedSources
}

/** Extracts unique game entries from lobby data, limited to the specified count. */
export function getMostLikedGames(limit: number): MediaEntry[] {
  const seenCodes = new Set<string>()
  const entries: MediaEntry[] = []

  for (const category of getLobbyCategories('playfame')) {
    for (const product of toCategoryProducts(category)) {
      const entry = toMediaEntry(product)
      if (!entry || seenCodes.has(entry.code)) {
        continue
      }

      seenCodes.add(entry.code)
      entries.push(entry)

      if (entries.length >= limit) {
        return entries
      }
    }
  }

  return entries
}

function toCategoryProducts(category: { products?: unknown }): Array<{
  code?: string
  title?: string
  supplierCode?: string
}> {
  return Array.isArray(category.products)
    ? (category.products as Array<{ code?: string; title?: string; supplierCode?: string }>)
    : []
}

function toMediaEntry(product: { code?: string; title?: string; supplierCode?: string }): MediaEntry | null {
  const code = product.code?.trim()
  if (!code) return null

  return {
    code,
    title: product.title?.trim() || 'Unknown Game',
    supplierCode: toProviderLabel(product.supplierCode ?? ''),
    tags: [],
  }
}

/** Extracts followed creators from the creators data JSON, limited to the specified count. */
export function getFollowedCreators(limit: number): CreatorEntry[] {
  const sourceItems = Array.isArray((creatorsData as { items?: unknown }).items)
    ? (creatorsData as { items: Array<Record<string, unknown>> }).items
    : []

  return sourceItems.slice(0, limit).map((item, index) => ({
    creatorCode: toSafeText(item.creatorCode, `creator-${String(index)}`),
    displayName: toSafeText(item.displayName, 'Creator'),
    handle: toSafeText(item.handle, `@creator${String(index + 1)}`),
    avatarImageUrl: toSafeText(item.avatarImageUrl, CREATOR_IMAGE_FALLBACK),
    live: Boolean(item.live),
    startAt: typeof item.startAt === 'number' ? item.startAt : undefined,
    isFollowing: typeof item.isFollowing === 'boolean' ? item.isFollowing : undefined,
  }))
}

/** Resolves the initial username from localStorage or returns the brand default. */
export function resolveInitialUsername(brandId: string = 'playfame'): string {
  const defaultUsername =
    brandId in DEFAULT_NICKNAMES_BY_BRAND
      ? DEFAULT_NICKNAMES_BY_BRAND[brandId as SharedBrandId]
      : DEFAULT_NICKNAMES_BY_BRAND.playfame

  if (typeof window === 'undefined') {
    return defaultUsername
  }

  const storedUsername = window.localStorage.getItem(USERNAME_STORAGE_KEY)?.trim()
  if (storedUsername && storedUsername.length > 0 && storedUsername !== DEFAULT_NICKNAMES_BY_BRAND.playfame) {
    return storedUsername
  }

  return defaultUsername
}

/** Resolves the initial communication preferences from localStorage or returns defaults. */
export function resolveInitialCommunicationPrefs(): CommunicationPreferences {
  if (typeof window === 'undefined') {
    return MOCK_USER.communicationPrefs
  }

  try {
    const storedPrefsRaw = window.localStorage.getItem(COMM_PREFS_STORAGE_KEY)
    if (!storedPrefsRaw) {
      return MOCK_USER.communicationPrefs
    }

    const parsedPrefs = JSON.parse(storedPrefsRaw) as Partial<CommunicationPreferences>
    if (
      typeof parsedPrefs.email === 'boolean' &&
      typeof parsedPrefs.push === 'boolean' &&
      typeof parsedPrefs.sms === 'boolean'
    ) {
      return {
        email: parsedPrefs.email,
        push: parsedPrefs.push,
        sms: parsedPrefs.sms,
      }
    }
  } catch {
    // Fallback to defaults for malformed localStorage payloads
  }

  return MOCK_USER.communicationPrefs
}

/** Converts a CreatorEntry to the StreamingCreatorInfo shape used by CreatorCard. */
export function toCreatorStreamInfo(entry: CreatorEntry): StreamingCreatorInfo {
  return {
    handle: entry.handle,
    displayName: entry.displayName,
    creatorCode: entry.creatorCode,
    avatarImageUrl: entry.avatarImageUrl || CREATOR_IMAGE_FALLBACK,
    live: entry.live,
    startAt: entry.startAt,
    isFollowing: entry.isFollowing,
  }
}
