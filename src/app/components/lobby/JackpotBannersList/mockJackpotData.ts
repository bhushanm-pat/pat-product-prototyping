export type JackpotTier = 'grand' | 'major' | 'minor' | 'mini'
export type JackpotType = 'GC' | 'SC'

export interface JackpotTierData {
  amount: number
  lastWon: string
}

export interface JackpotData {
  grand: JackpotTierData
  major: JackpotTierData
  minor: JackpotTierData
  mini: JackpotTierData
}

export const mockJackpotData: Record<JackpotType, JackpotData> = {
  GC: {
    grand: { amount: 2847563, lastWon: '2 hours ago' },
    major: { amount: 567890, lastWon: '5 hours ago' },
    minor: { amount: 123456, lastWon: '1 hour ago' },
    mini: { amount: 45678, lastWon: '30 minutes ago' },
  },
  SC: {
    grand: { amount: 15234.56, lastWon: '4 hours ago' },
    major: { amount: 3456.78, lastWon: '1 hour ago' },
    minor: { amount: 876.54, lastWon: '45 minutes ago' },
    mini: { amount: 234.12, lastWon: '15 minutes ago' },
  },
}

// Tier display order - REVERSED as per native app (MINI at top, GRAND at bottom)
export const JACKPOT_TIERS: JackpotTier[] = ['mini', 'minor', 'major', 'grand']

// Tier color mapping using CSS variables from theme
export const TIER_COLORS: Record<JackpotTier, string> = {
  mini: 'var(--color-jackpot-mini)',
  minor: 'var(--color-jackpot-minor)',
  major: 'var(--color-jackpot-major)',
  grand: 'var(--color-jackpot-grand)',
}

// Tier labels - GRAND is uppercase, others are Title Case (native: JACKPOT_NAMES)
export const TIER_LABELS: Record<JackpotTier, string> = {
  grand: 'GRAND',
  major: 'Major',
  minor: 'Minor',
  mini: 'Mini',
}

// Currency labels (native: JACKPOT_COUNT_TEXTS)
export const CURRENCY_LABELS: Record<JackpotType, string> = {
  GC: 'Gold Coins',
  SC: 'Sweepstakes Coins',
}
