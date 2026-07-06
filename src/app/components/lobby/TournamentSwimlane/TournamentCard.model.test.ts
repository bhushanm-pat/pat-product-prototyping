import { describe, expect, it } from 'vitest'
import type { Tournament } from '@/app/types/tournament'
import { buildTournamentCardModel } from './TournamentCard.model'

function tournament(overrides: Partial<Tournament> = {}): Tournament {
  return {
    code: 'daily-wins',
    title: 'Daily Wins',
    icon: '/tournament.webp',
    startDate: '2026-06-12T10:00:00.000Z',
    endDate: '2026-06-13T10:00:00.000Z',
    status: 'RUNNING',
    joined: true,
    totalJoins: 1234,
    currentPlace: 3,
    currentScore: 120,
    config: {
      minBetAmount: 0.2,
      maxAmountOfRounds: null,
      currency: 'SC',
    },
    prizes: [],
    prizePool: {
      sc: 1500,
      gc: 0,
      freeSpins: 0,
    },
    eligibleGameCodes: ['fruit-frenzy'],
    ...overrides,
  }
}

describe('TournamentCard model', () => {
  it('builds running joined-card display state', () => {
    expect(buildTournamentCardModel(tournament())).toMatchObject({
      isRunning: true,
      isUpcoming: false,
      isFinished: false,
      statusText: 'Running',
      statusTone: 'running',
      showCurrentPlace: true,
      currentPlaceText: '#3',
      minSpinText: 'Min spin: SC 0.2',
      spinLimitText: null,
      totalEntriesText: '1,234',
      prizePoolText: 'SC 1.5K',
      action: { label: 'Open', disabled: false },
    })
  })

  it('builds unjoined and ended action states', () => {
    expect(buildTournamentCardModel(tournament({ joined: false, currentPlace: null }))).toMatchObject({
      showCurrentPlace: false,
      action: { label: 'Join', disabled: false },
    })
    expect(buildTournamentCardModel(tournament({ status: 'ENDED' }))).toMatchObject({
      isFinished: true,
      statusText: 'Ended',
      statusTone: 'ended',
      action: { label: 'Open', disabled: true },
    })
  })

  it('formats finite spin limits separately from unlimited spin limits', () => {
    expect(
      buildTournamentCardModel(
        tournament({
          config: { minBetAmount: 1, maxAmountOfRounds: 50, currency: 'GC' },
        }),
      ),
    ).toMatchObject({
      minSpinText: 'Min spin: GC 1',
      spinLimitText: 'Spin limit: 50',
    })
  })
})
