import { describe, expect, it } from 'vitest'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import {
  buildCreatorFormData,
  formatCreatorModifiedAt,
  getCreatorLevelOptions,
  hasCreatorImages,
  hasExistingCreator,
} from '@/backoffice/components/pages/account/accountCreatorViewModel'

const profile = mockAccountData.profile

const makeProfile = (overrides: Partial<AccountProfile>): AccountProfile => ({
  ...profile,
  ...overrides,
})

describe('accountCreatorViewModel', () => {
  it('builds creator form data from account profile', () => {
    const data = buildCreatorFormData(makeProfile({ id: '42', displayName: 'Lucky Streamer' }))

    expect(data).toMatchObject({
      handle: '@lucky_streamer',
      displayName: 'Lucky Streamer',
      affiliateId: 'AFF-42-CX',
      landingUrl: '/lucky-streamer-hub',
      chatGroupCode: 'GRP-42',
      levelPriority: 3,
      active: true,
      streamingAllowed: true,
    })
    expect(hasExistingCreator(data)).toBe(true)
    expect(hasCreatorImages(data)).toBe(true)
  })

  it('formats creator levels and nullable modification dates', () => {
    expect(getCreatorLevelOptions()).toEqual([
      { value: '1', label: 'Bronze' },
      { value: '2', label: 'Silver' },
      { value: '3', label: 'Gold' },
      { value: '4', label: 'Platinum' },
      { value: '5', label: 'Diamond' },
    ])
    expect(formatCreatorModifiedAt(null)).toBe('Never')
    expect(formatCreatorModifiedAt('2025-01-15T10:30:00Z')).toContain('2025')
  })
})
