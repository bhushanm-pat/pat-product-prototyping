import type { BrandId } from '@/app/brands'

export interface ReferralStatistics {
  invited: number
  qualifiedLevel1: number
  qualifiedLevel2: number
  scRewards: number
}

export interface ReferralData {
  statistics: ReferralStatistics
  referralUrl: string
  referralCode: string
}

export const mockReferralData: ReferralData = {
  statistics: {
    invited: 12,
    qualifiedLevel1: 8,
    qualifiedLevel2: 3,
    scRewards: 156.5,
  },
  referralUrl: 'https://playfame.com/ref/ABC123',
  referralCode: 'ABC123',
}

/** Visible referral URL/code overrides for each branded shared RAF card. */
const BRAND_REFERRAL_LINKS: Partial<Record<BrandId, Pick<ReferralData, 'referralUrl' | 'referralCode'>>> = {
  playfame: {
    referralUrl: 'https://playfame.com/ref/ABC123',
    referralCode: 'ABC123',
  },
  ace: {
    referralUrl: 'https://ace.com/ref/ACE97531',
    referralCode: 'ACE97531',
  },
  spindoo: {
    referralUrl: 'https://spindoo.us/ref/SPIN13579',
    referralCode: 'SPIN13579',
  },
  jackpota: {
    referralUrl: 'https://jackpota.com/ref/JP24680',
    referralCode: 'JP24680',
  },
}

/** Returns referral data with an active-brand URL and invite code. */
export function getReferralDataForBrand(brandId: BrandId): ReferralData {
  return {
    ...mockReferralData,
    ...(BRAND_REFERRAL_LINKS[brandId] ?? BRAND_REFERRAL_LINKS.playfame),
  }
}

export const REFERRAL_INFO_TEXT = {
  title: 'Refer a Friend',
  description: 'Invite friends and earn rewards! Get',
  gcAmount: '5,000 GC',
  scAmount: '2.50 SC',
  suffix: 'for each friend who signs up and plays.',
  termsLink: 'Terms & Conditions',
}

export const STAT_LABELS = {
  invited: 'Friends Invited',
  qualifiedLevel1: 'Qualified Lv1',
  qualifiedLevel2: 'Qualified Lv2',
  scRewards: 'SC Rewards',
}
