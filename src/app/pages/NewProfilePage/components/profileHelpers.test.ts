import { beforeEach, describe, expect, it } from 'vitest'
import {
  computeProfileBadges,
  formatMemberDuration,
  getMostLikedGames,
  isAccountTargetSection,
  resolveInitialUsername,
  type ProfileBadgeInput,
} from '@/app/pages/NewProfilePage/components/profileHelpers'
import { ACCOUNT_TARGET_SECTIONS } from '@/app/pages/NewProfilePage/lib/profileSections'
import { USERNAME_STORAGE_KEY, getMockNewProfileUser } from '@/app/pages/NewProfilePage/components/profileTypes'

const NOW = new Date('2024-01-15T12:00:00.000Z')
const NOW_MS = NOW.getTime()

const BASE_BADGE_INPUT: ProfileBadgeInput = {
  kycVerified: true,
  emailVerified: false,
  createdAt: '2024-01-02T12:00:00.000Z',
  hasPlayedGames: false,
  loyaltyRank: null,
  oauthLinked: false,
  isInfluencer: false,
  newsletterSubscribed: false,
}

describe('formatMemberDuration', () => {
  it('formats invalid or future dates defensively', () => {
    expect(formatMemberDuration('not-a-date', NOW)).toBe('Member')
    expect(formatMemberDuration('2024-01-16T12:00:00.000Z', NOW)).toBe('Member for 1 day')
  })

  it('formats day and week durations', () => {
    expect(formatMemberDuration('2024-01-15T10:00:00.000Z', NOW)).toBe('Member for 1 day')
    expect(formatMemberDuration('2024-01-10T12:00:00.000Z', NOW)).toBe('Member for 5 days')
    expect(formatMemberDuration('2024-01-05T12:00:00.000Z', NOW)).toBe('Member for 1 week')
    expect(formatMemberDuration('2023-12-25T12:00:00.000Z', NOW)).toBe('Member for 3 weeks')
  })

  it('formats month and year durations', () => {
    expect(formatMemberDuration('2023-11-15T12:00:00.000Z', NOW)).toBe('Member for 2 months')
    expect(formatMemberDuration('2022-01-15T12:00:00.000Z', NOW)).toBe('Member for 2 years')
  })
})

describe('computeProfileBadges', () => {
  it('uses injected time for account-age badges', () => {
    expect(computeProfileBadges({ ...BASE_BADGE_INPUT, createdAt: '2024-01-02T12:00:00.000Z' }, NOW_MS)[1]?.id).toBe(
      'new-member',
    )
    expect(computeProfileBadges({ ...BASE_BADGE_INPUT, createdAt: '2024-01-01T12:00:00.000Z' }, NOW_MS)[1]?.id).toBe(
      'regular',
    )
    expect(computeProfileBadges({ ...BASE_BADGE_INPUT, createdAt: '2023-01-15T12:00:00.000Z' }, NOW_MS)[1]?.id).toBe(
      'veteran',
    )
    expect(computeProfileBadges({ ...BASE_BADGE_INPUT, createdAt: '2021-01-15T12:00:00.000Z' }, NOW_MS)[1]?.id).toBe(
      'og',
    )
  })

  it('keeps profile badges capped and priority ordered', () => {
    const badges = computeProfileBadges(
      {
        ...BASE_BADGE_INPUT,
        kycVerified: false,
        createdAt: '2020-01-15T12:00:00.000Z',
        hasPlayedGames: true,
        loyaltyRank: 5,
        oauthLinked: true,
        isInfluencer: true,
        newsletterSubscribed: true,
      },
      NOW_MS,
    )

    expect(badges.map((badge) => badge.id)).toEqual(['unverified', 'og', 'creator', 'high-roller'])
  })
})

describe('getMostLikedGames', () => {
  it('returns unique PlayFame lobby games in profile media shape', () => {
    const games = getMostLikedGames(3)

    expect(games).toEqual([
      {
        code: 'oa_coin_up_hot_fire',
        title: 'Coin UP: Hot Fire',
        supplierCode: '3oaksgaming',
        tags: [],
      },
      {
        code: 'evo_6386',
        title: 'Piggy Bank: 3 Pots Bonanza',
        supplierCode: 'Evoplay',
        tags: [],
      },
      {
        code: 'oa_aztec_fire',
        title: 'Aztec Fire',
        supplierCode: '3oaksgaming',
        tags: [],
      },
    ])
  })
})

describe('isAccountTargetSection', () => {
  it('accepts every registered account target section', () => {
    for (const section of ACCOUNT_TARGET_SECTIONS) {
      expect(isAccountTargetSection(section)).toBe(true)
    }
  })

  it('rejects null and unregistered section values', () => {
    expect(isAccountTargetSection(null)).toBe(false)
    expect(isAccountTargetSection('not-a-real-section')).toBe(false)
  })
})

describe('resolveInitialUsername', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('uses brand-specific defaults and upgrades the legacy LuckySpins fallback', () => {
    expect(resolveInitialUsername('megabonanza')).toBe('Mega Player')
    expect(resolveInitialUsername('ace')).toBe('Ace Player')

    window.localStorage.setItem(USERNAME_STORAGE_KEY, 'LuckySpins')
    expect(resolveInitialUsername('spindoo')).toBe('Spindoo Star')
  })

  it('preserves an edited username across brands', () => {
    window.localStorage.setItem(USERNAME_STORAGE_KEY, 'CustomPlayer')

    expect(resolveInitialUsername('jackpota')).toBe('CustomPlayer')
  })
})

describe('getMockNewProfileUser', () => {
  it('returns target-brand account data instead of PlayFame demo placeholders', () => {
    expect(getMockNewProfileUser('megabonanza')).toMatchObject({
      accountId: 'megabonanza/mb-67890',
      personalInfo: { firstName: 'Maya', email: 'maya.reyes@example.com' },
    })
    expect(getMockNewProfileUser('spindoo')).toMatchObject({
      accountId: 'spindoo/spin-13579',
      personalInfo: { firstName: 'Sofia', email: 'sofia.calder@example.com' },
    })
  })
})
