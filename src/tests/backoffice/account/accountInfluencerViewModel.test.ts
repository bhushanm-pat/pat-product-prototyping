import { describe, expect, it } from 'vitest'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import {
  buildInfluencerFormData,
  formatInfluencerModifiedAt,
  hasExistingInfluencerNickname,
  isValidInfluencerAccountMode,
} from '@/backoffice/components/pages/account/accountInfluencerViewModel'

const makeProfile = (overrides: Partial<AccountProfile>): AccountProfile => ({
  ...mockAccountData.profile,
  ...overrides,
})

describe('accountInfluencerViewModel', () => {
  it('builds influencer form data from account profile', () => {
    const data = buildInfluencerFormData(makeProfile({ displayName: 'Lucky Host' }))

    expect(data).toMatchObject({
      active: true,
      nickname: 'Lucky Host_Gaming',
      banner_url: 'https://cdn.playfame.com/banners/lucky host-banner.webp',
      rewardInUsdWeekly: 250,
      createdGiveawaysDaily: 5,
      allowedToCreateCoinCampaign: true,
      allowedToCreateFreeSpinCampaign: false,
    })
    expect(hasExistingInfluencerNickname(data)).toBe(true)
  })

  it('validates account modes and formats modified timestamps', () => {
    expect(isValidInfluencerAccountMode('sweepstake')).toBe(true)
    expect(isValidInfluencerAccountMode('gold')).toBe(false)
    expect(formatInfluencerModifiedAt('2025-01-10T14:30:00Z')).toContain('2025')
  })
})
