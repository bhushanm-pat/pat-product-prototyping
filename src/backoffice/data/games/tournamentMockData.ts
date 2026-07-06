export type TournamentBoStatus = 'RUNNING' | 'UPCOMING' | 'ENDED'
export type TournamentBoCurrency = 'SC' | 'GC'

export interface TournamentBoPrizePool {
  freeSpins: number
  gc: number
  sc: number
}

export interface TournamentBoPrizeTier {
  endPosition: number
  gcAmount: number
  scAmount: number
  startPosition: number
}

export interface TournamentBoTemplate {
  code: string
  currency: TournamentBoCurrency
  eligibleGameCodes: readonly string[]
  joined: boolean
  maxAmountOfRounds: number | null
  minBetAmount: number
  prizePool: TournamentBoPrizePool
  prizes: readonly TournamentBoPrizeTier[]
  scheduleLabel: string
  status: TournamentBoStatus
  title: string
  totalJoins: number
}

export const tournamentBoTemplates: readonly TournamentBoTemplate[] = [
  {
    code: '24-hour-power-play',
    currency: 'SC',
    eligibleGameCodes: ['fruit-frenzy'],
    joined: false,
    maxAmountOfRounds: null,
    minBetAmount: 0.2,
    prizePool: { freeSpins: 0, gc: 0, sc: 6000 },
    prizes: [
      { startPosition: 1, endPosition: 1, scAmount: 2000, gcAmount: 0 },
      { startPosition: 2, endPosition: 2, scAmount: 1000, gcAmount: 0 },
      { startPosition: 3, endPosition: 3, scAmount: 500, gcAmount: 0 },
      { startPosition: 4, endPosition: 10, scAmount: 250, gcAmount: 0 },
    ],
    scheduleLabel: 'Dynamic 21h run',
    status: 'RUNNING',
    title: '24-Hour Power Play',
    totalJoins: 822,
  },
  {
    code: 'new-year-multiplier-rush',
    currency: 'SC',
    eligibleGameCodes: ['fruit-frenzy'],
    joined: true,
    maxAmountOfRounds: null,
    minBetAmount: 0.1,
    prizePool: { freeSpins: 50, gc: 25000, sc: 10000 },
    prizes: [
      { startPosition: 1, endPosition: 1, scAmount: 3000, gcAmount: 5000 },
      { startPosition: 2, endPosition: 5, scAmount: 1500, gcAmount: 2500 },
      { startPosition: 6, endPosition: 20, scAmount: 500, gcAmount: 500 },
    ],
    scheduleLabel: 'Dynamic 22h run',
    status: 'RUNNING',
    title: 'New Year Multiplier Rush',
    totalJoins: 1176,
  },
  {
    code: 'mega-spin-madness',
    currency: 'SC',
    eligibleGameCodes: ['fruit-frenzy'],
    joined: false,
    maxAmountOfRounds: 50,
    minBetAmount: 0.5,
    prizePool: { freeSpins: 100, gc: 15000, sc: 3500 },
    prizes: [
      { startPosition: 1, endPosition: 1, scAmount: 750, gcAmount: 2500 },
      { startPosition: 2, endPosition: 3, scAmount: 400, gcAmount: 1000 },
      { startPosition: 4, endPosition: 10, scAmount: 150, gcAmount: 500 },
      { startPosition: 11, endPosition: 25, scAmount: 75, gcAmount: 250 },
    ],
    scheduleLabel: 'Dynamic 18h run',
    status: 'RUNNING',
    title: 'Mega Spin Madness',
    totalJoins: 892,
  },
]
