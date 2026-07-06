/**
 * Mock Creator Profile Data
 *
 * Sample creator profile data for the mock creator profile page.
 * Uses downloaded assets from the PlayFame CDN.
 *
 * @see src/app/types/creator.ts for type definitions
 */

import type { Creator, DealPeriod } from '@/app/types/creator'

/**
 * Mock deal history for @luckyspins.
 * Periods are contiguous and ordered oldest-first.
 * The most recent period has endDate: null (ongoing).
 */
export const mockDealHistory: DealPeriod[] = [
  {
    id: 'deal-001',
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    revSharePercent: 10,
    fixedFee: 250,
  },
  {
    id: 'deal-002',
    startDate: '2024-07-01',
    endDate: '2024-12-31',
    revSharePercent: 12.5,
    fixedFee: 350,
  },
  {
    id: 'deal-003',
    startDate: '2025-01-01',
    endDate: '2025-09-30',
    revSharePercent: 15,
    fixedFee: 500,
  },
  {
    id: 'deal-004',
    startDate: '2025-10-01',
    endDate: null,
    revSharePercent: 18,
    fixedFee: 600,
  },
]

/**
 * Mock daily purchase aggregations for the current month (Feb 2026).
 * Each entry represents total raw purchase amounts on that calendar day.
 * Keys are ISO dates (YYYY-MM-DD), values are USD amounts.
 */
export const mockPurchasesByDay: Record<string, number> = {
  '2026-02-01': 1820.0,
  '2026-02-02': 2150.5,
  '2026-02-03': 980.75,
  '2026-02-04': 3400.0,
  '2026-02-05': 1650.25,
  '2026-02-06': 2900.0,
  '2026-02-07': 1200.5,
  '2026-02-08': 4100.0,
  '2026-02-09': 2780.0,
  '2026-02-10': 3350.5,
}

/**
 * Mock creator profile for the "My Creator Profile" page.
 * This represents the currently logged-in user's creator profile.
 */
export const mockMyCreatorProfile: Creator = {
  code: 'me-creator-001',
  remoteCode: '1abcb0a0/1111190647711',
  handle: '@luckyspins',
  displayName: 'LuckySpins',
  description:
    'Welcome to my PlayFame creator profile! I love sharing my gaming experiences and connecting with fans. Join me for exciting streams, exclusive giveaways, and the best social casino content around.',
  avatarImageUrl: '/assets/images/creators/profile-avatar.webp',
  bannerImageUrl: '/assets/images/creators/profile-banner.webp',
  dealId: 1,
  dealHistory: mockDealHistory,
  followersCount: 12547,
  referralsCount: 234,
  visible: true,
  active: true,
  streamsInTestMode: false,
  chatEnabled: true,
  chatGroupCode: 'creator-me-chat',
  socialLinks: [
    { platform: 'twitter', url: 'https://twitter.com/playfame', label: '@playfame' },
    { platform: 'instagram', url: 'https://instagram.com/playfame', label: '@playfame' },
    { platform: 'tiktok', url: 'https://tiktok.com/@playfame', label: '@playfame' },
    { platform: 'facebook', url: 'https://facebook.com/playfame', label: 'PlayFame' },
  ],
}

/**
 * Get the mock creator profile by handle.
 * Returns the "me" profile for '/creator/me' route or searches existing data.
 *
 * @param handle - Creator handle to look up
 * @returns Creator profile or null if not found
 */
export function getCreatorByHandle(handle: string): Creator | null {
  if (handle === 'me' || handle === '@luckyspins' || handle === 'luckyspins') {
    return mockMyCreatorProfile
  }
  // Could extend to search other creators in the future
  return null
}

/**
 * Format follower count for display (e.g., 12547 -> "12.5K")
 *
 * @param count - Raw follower count
 * @returns Formatted string
 */
export function formatFollowerCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`
  }
  return count.toString()
}
