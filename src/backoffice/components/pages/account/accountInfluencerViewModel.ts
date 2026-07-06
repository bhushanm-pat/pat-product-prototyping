import type { AccountProfile } from '@/backoffice/data/account/accountTypes'

export interface InfluencerFormData {
  active: boolean
  nickname: string
  banner_url: string
  rewardInUsdWeekly: number
  createdGiveawaysDaily: number
  allowedToCreateCoinCampaign: boolean
  allowedToCreateFreeSpinCampaign: boolean
  modified_at: string
}

const VALID_INFLUENCER_ACCOUNT_MODES = new Set(['sweepstake', 'sweepstake_preview', 'sweepstake_preview_web'])

/**
 * Builds the Account Influencer form fixture from profile data.
 */
export const buildInfluencerFormData = (profile: AccountProfile): InfluencerFormData => ({
  active: true,
  nickname: `${profile.displayName}_Gaming`,
  banner_url: `https://cdn.playfame.com/banners/${profile.displayName.toLowerCase()}-banner.webp`,
  rewardInUsdWeekly: 250.0,
  createdGiveawaysDaily: 5,
  allowedToCreateCoinCampaign: true,
  allowedToCreateFreeSpinCampaign: false,
  modified_at: '2025-01-10T14:30:00Z',
})

/**
 * Checks whether the current account mode supports influencer controls.
 */
export const isValidInfluencerAccountMode = (accountMode: string): boolean =>
  VALID_INFLUENCER_ACCOUNT_MODES.has(accountMode)

/**
 * Checks whether the account already has an influencer nickname.
 */
export const hasExistingInfluencerNickname = (data: InfluencerFormData): boolean => Boolean(data.nickname)

/**
 * Formats the Account Influencer modified-at timestamp.
 */
export const formatInfluencerModifiedAt = (modifiedAt: string): string =>
  new Date(modifiedAt).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
