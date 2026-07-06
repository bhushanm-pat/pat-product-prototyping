import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { Tournament, LeaderboardEntry } from '@/app/types/tournament'
import { LeaderboardTab } from './LeaderboardTab'

const baseTournament: Tournament = {
  code: 'test-tournament',
  title: 'Test Tournament',
  icon: '/assets/images/tournaments/tile-header1.webp',
  startDate: '2025-01-01T00:00:00Z',
  endDate: '2025-01-02T00:00:00Z',
  status: 'RUNNING',
  joined: true,
  totalJoins: 500,
  currentPlace: 2,
  currentScore: 950,
  config: {
    minBetAmount: 0.1,
    maxAmountOfRounds: null,
    currency: 'SC',
  },
  prizes: [
    { startPosition: 1, endPosition: 1, scAmount: 100, gcAmount: 0 },
    { startPosition: 2, endPosition: 2, scAmount: 50, gcAmount: 0 },
    { startPosition: 3, endPosition: 10, scAmount: 10, gcAmount: 0 },
  ],
  prizePool: { sc: 1000, gc: 0, freeSpins: 0 },
  eligibleGameCodes: ['fruit-frenzy'],
}

const leaderboard: LeaderboardEntry[] = [
  { rank: 1, displayName: 'Alpha', score: 1000, isYou: false },
  { rank: 2, displayName: 'Bravo', score: 900, isYou: false },
  { rank: 3, displayName: 'Charlie', score: 800, isYou: false },
]

function getRowTextFor(name: string): string {
  const nameElement = screen.getByText(name)
  // eslint-disable-next-line testing-library/no-node-access -- leaderboard rows require parent traversal for full row text
  const row = nameElement.parentElement?.parentElement
  return row?.textContent ?? ''
}

describe('LeaderboardTab', () => {
  it('inserts current user without duplicate ranks when user is missing from leaderboard', () => {
    render(<LeaderboardTab tournament={baseTournament} leaderboard={leaderboard} />)

    // User should be inserted at #2.
    expect(getRowTextFor('You')).toContain('2You')

    // Existing rows at and below #2 should shift down.
    expect(getRowTextFor('Bravo')).toContain('3Bravo')
    expect(getRowTextFor('Charlie')).toContain('4Charlie')

    // No duplicate "2" rank badges should remain.
    expect(screen.getAllByText('2')).toHaveLength(1)
  })
})
