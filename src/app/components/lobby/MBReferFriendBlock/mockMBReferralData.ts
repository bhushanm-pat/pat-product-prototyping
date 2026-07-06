export interface MBReferralStatistics {
  invited: number
  qualifiedLevel1: number
  qualifiedLevel2: number
  scRewards: number
}

export interface MBReferralData {
  statistics: MBReferralStatistics
  referralUrl: string
  referralCode: string
}

export const mockMBReferralData: MBReferralData = {
  statistics: {
    invited: 0,
    qualifiedLevel1: 0,
    qualifiedLevel2: 0,
    scRewards: 0,
  },
  referralUrl: 'https://www.megabonanza.com/?r=317...',
  referralCode: '317ABC',
}

export const MB_REFERRAL_INFO_TEXT = {
  title: 'Refer a Friend',
  gcPrefix: 'Get up to',
  gcAmount: '130,000 Gold Coins',
  scPrefix: 'And an additional',
  scAmount: '65 Sweepstakes Coins',
  termsLink: 'Promotion Terms Apply',
}

export const MB_STAT_LABELS = {
  invited: 'Invited Friends:',
  qualifiedLevel1: 'Qualified for Level 1:',
  qualifiedLevel2: 'Qualified for Level 2:',
  scRewards: 'SC Rewards Earned:',
}
