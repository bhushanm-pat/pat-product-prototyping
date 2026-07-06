import { describe, expect, it } from 'vitest'
import type { Tournament } from '@/app/types/tournament'
import {
  createTournamentWidgetViewModel,
  getTournamentWidgetPrizeForPosition,
  shouldRenderTournamentWidget,
} from './TournamentWidget.model'

const TOURNAMENT: Tournament = {
  code: 'spring-sprint',
  title: 'Spring Sprint',
  icon: '/assets/images/tournaments/tile-header1.webp',
  startDate: '2026-01-01T00:00:00Z',
  endDate: '2026-01-02T00:00:00Z',
  status: 'RUNNING',
  joined: true,
  totalJoins: 500,
  currentPlace: 3,
  currentScore: 12345,
  config: {
    minBetAmount: 0.2,
    maxAmountOfRounds: null,
    currency: 'SC',
  },
  prizes: [
    { startPosition: 1, endPosition: 1, scAmount: 100, gcAmount: 0 },
    { startPosition: 2, endPosition: 3, scAmount: 50, gcAmount: 0 },
  ],
  prizePool: { sc: 150, gc: 0, freeSpins: 0 },
  eligibleGameCodes: ['fruit-frenzy'],
}

describe('TournamentWidget.model', () => {
  it('renders only running tournaments', () => {
    expect([
      shouldRenderTournamentWidget(null),
      shouldRenderTournamentWidget({ ...TOURNAMENT, status: 'ENDED' }),
      shouldRenderTournamentWidget(TOURNAMENT),
    ]).toEqual([false, false, true])
  })

  it('finds prize tiers by inclusive position bounds', () => {
    expect([
      getTournamentWidgetPrizeForPosition(null, TOURNAMENT.prizes),
      getTournamentWidgetPrizeForPosition(1, TOURNAMENT.prizes),
      getTournamentWidgetPrizeForPosition(3, TOURNAMENT.prizes),
      getTournamentWidgetPrizeForPosition(99, TOURNAMENT.prizes),
    ]).toEqual([0, 100, 50, 0])
  })

  it('builds compact labels for the tournament widget chrome', () => {
    expect(createTournamentWidgetViewModel(TOURNAMENT)).toEqual({
      tournamentCode: 'spring-sprint',
      placeLabel: '#3',
      minBetLabel: 'SC 0.2',
      scoreLabel: '12,345 pts',
      prizeLabel: 'SC 50',
    })
  })

  it('uses fallback labels when place and minimum bet are missing', () => {
    expect(
      createTournamentWidgetViewModel({
        ...TOURNAMENT,
        currentPlace: null,
        config: { ...TOURNAMENT.config, minBetAmount: Number.NaN },
      }),
    ).toMatchObject({
      placeLabel: '#-',
      minBetLabel: 'SC 0.1',
      prizeLabel: 'SC 0',
    })
  })
})
