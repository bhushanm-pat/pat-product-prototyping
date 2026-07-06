import { describe, expect, it } from 'vitest'
import type { JackpotPreference, JackpotTier } from '@/backoffice/data/types'
import {
  DEFAULT_JACKPOT_PREFERENCE_FILTERS,
  filterJackpotTiers,
  filterJackpotPreferences,
  getJackpotPreferenceRows,
  getJackpotTierRows,
} from '@/backoffice/components/pages/jackpots/jackpotsViewModel'

const makePreference = (overrides: Partial<JackpotPreference>): JackpotPreference => ({
  id: 1,
  title: 'Gold Jackpot',
  currency: 'GC',
  chance: 10,
  minContribution: 1,
  maxContribution: 100,
  minMultiplier: 1,
  maxMultiplier: 100,
  optional: false,
  enabled: true,
  tags: [],
  createdAt: '2026-01-01T12:00:00.000Z',
  modifiedAt: '2026-01-02T12:00:00.000Z',
  ...overrides,
})

const makeTier = (overrides: Partial<JackpotTier>): JackpotTier => ({
  id: 1,
  preferencesId: 1,
  code: 'mini',
  title: 'Mini',
  type: 'mini',
  inactive: false,
  chance: 10,
  seed: 1000,
  contributionStakePercent: 1,
  nextContributionStakePercent: 2,
  distributionType: 'default',
  maxWinAmount: null,
  communityPoolPercentage: null,
  communityWinnerCount: null,
  contributionWindow: null,
  mustDropEnabled: false,
  mustDropDays: null,
  mustDropHours: null,
  mustDropMinutes: null,
  createdAt: '2026-01-01T12:00:00.000Z',
  modifiedAt: '2026-01-02T12:00:00.000Z',
  ...overrides,
})

describe('jackpotsViewModel', () => {
  it('filters preferences by currency, enabled state, and trimmed search', () => {
    const preferences = [
      makePreference({ id: 1, title: 'Gold Jackpot', currency: 'GC', enabled: true }),
      makePreference({ id: 2, title: 'Sweep Jackpot', currency: 'SC', enabled: false }),
    ]

    expect(
      filterJackpotPreferences(preferences, {
        ...DEFAULT_JACKPOT_PREFERENCE_FILTERS,
        currency: 'SC',
        enabled: 'false',
        search: ' sweep ',
      }).map((preference) => preference.id),
    ).toEqual([2])
  })

  it('builds display rows with tier counts and enabled badges', () => {
    const rows = getJackpotPreferenceRows(
      [
        makePreference({
          id: 7,
          title: 'Sweep Drop',
          currency: 'SC',
          chance: 25,
          minContribution: 2,
          maxContribution: 75,
          optional: true,
          enabled: false,
        }),
      ],
      [
        makeTier({ id: 1, preferencesId: 7 }),
        makeTier({ id: 2, preferencesId: 7 }),
        makeTier({ id: 3, preferencesId: 8 }),
      ],
    )

    expect(rows).toEqual([
      {
        editId: 7,
        id: '7',
        title: 'Sweep Drop',
        currency: 'SC',
        chance: '25',
        minContribution: '2',
        maxContribution: '75',
        optional: 'Required',
        tierCount: '2',
        enabled: { variant: 'secondary', label: 'Disabled' },
      },
    ])
  })

  it('filters and builds display rows for jackpot tiers', () => {
    const tiers = [
      makeTier({
        id: 10,
        inactive: false,
        chance: 0.25,
        seed: 500,
        contributionStakePercent: 1.5,
        title: 'Mini Drop',
        type: 'mini',
        distributionType: 'default',
      }),
      makeTier({
        id: 11,
        inactive: true,
        title: 'Hidden Drop',
        type: 'grand',
        distributionType: 'community',
      }),
    ]

    expect(filterJackpotTiers(tiers, false).map((tier) => tier.id)).toEqual([10])
    expect(filterJackpotTiers(tiers, true).map((tier) => tier.id)).toEqual([10, 11])
    expect(getJackpotTierRows([tiers[0]!])).toEqual([
      {
        editId: 10,
        id: '10',
        inactive: { variant: 'success', label: 'No' },
        chance: '0.25',
        seed: '500',
        contributionStakePercent: '1.5%',
        title: 'Mini Drop',
        type: 'MINI',
        distributionType: 'DEFAULT',
      },
    ])
  })
})
