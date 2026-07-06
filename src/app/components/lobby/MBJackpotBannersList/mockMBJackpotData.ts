export type MBJackpotTier = 'hourly' | 'daily' | 'mega'
export type MBJackpotType = 'GC' | 'SC'

export interface MBJackpotTierData {
  amount: number
  lastWonAmount?: number
  /** Countdown in seconds */
  countdownSeconds: number
}

export interface MBJackpotData {
  hourly: MBJackpotTierData
  daily: MBJackpotTierData
  mega: MBJackpotTierData
}

export const mockMBJackpotData: Record<MBJackpotType, MBJackpotData> = {
  SC: {
    hourly: { amount: 10.04, countdownSeconds: 3577 },
    daily: { amount: 1099.7, countdownSeconds: 84572 },
    mega: { amount: 57885.04, lastWonAmount: 75826.72, countdownSeconds: 0 },
  },
  GC: {
    hourly: { amount: 5432, countdownSeconds: 3577 },
    daily: { amount: 287650, countdownSeconds: 84572 },
    mega: { amount: 1847563, lastWonAmount: 2100345, countdownSeconds: 0 },
  },
}

export const MB_TIER_LABELS: Record<MBJackpotTier, string> = {
  hourly: 'HOURLY JACKPOTS',
  daily: 'DAILY JACKPOTS',
  mega: 'MEGA JACKPOTS',
}
