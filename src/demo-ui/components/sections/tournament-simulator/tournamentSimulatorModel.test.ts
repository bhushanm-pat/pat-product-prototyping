import { describe, expect, it, vi } from 'vitest'

import type { Tournament } from '@/app/types/tournament'
import { buildTournamentRows, getScorePresetDelta } from './tournamentSimulatorModel'

function tournament(overrides: Partial<Tournament> = {}): Tournament {
  return {
    code: 'tournament-a',
    title: 'Daily Drops Championship',
    icon: 'icon',
    startDate: '2026-06-11T00:00:00.000Z',
    endDate: '2026-06-11T02:00:00.000Z',
    status: 'RUNNING',
    joined: false,
    totalJoins: 100,
    currentPlace: null,
    currentScore: 0,
    config: {} as Tournament['config'],
    prizes: [],
    prizePool: {} as Tournament['prizePool'],
    eligibleGameCodes: [],
    ...overrides,
  }
}

describe('tournamentSimulatorModel', () => {
  it('builds status-table rows with duplicate title suffixes', () => {
    const onSelectTournament = vi.fn()
    const rows = buildTournamentRows({
      activeTournament: null,
      now: Date.parse('2026-06-11T01:00:00.000Z'),
      onSelectTournament,
      selectedTournamentCode: 'tournament-b',
      tournaments: [
        tournament({ code: 'tournament-a' }),
        tournament({ code: 'tournament-b', joined: true, currentPlace: 12, currentScore: 100 }),
      ],
    })

    expect(rows[0]?.ariaLabel).toContain('Daily Drops Championship #1, Open')
    expect(rows[1]?.ariaLabel).toContain('Daily Drops Championship #2, Joined')
    expect(rows[1]?.isSelected).toBe(true)

    rows[0]?.onClick?.()
    expect(onSelectTournament).toHaveBeenCalledWith('tournament-a')
  })

  it('labels active and ended tournaments distinctly', () => {
    const active = tournament({ code: 'active', joined: true })
    const ended = tournament({ code: 'ended', status: 'ENDED' })
    const rows = buildTournamentRows({
      activeTournament: active,
      now: Date.parse('2026-06-11T01:00:00.000Z'),
      onSelectTournament: () => {},
      selectedTournamentCode: null,
      tournaments: [active, ended],
    })

    expect(rows[0]?.cells.status).toBe('Active')
    expect(rows[1]?.cells.status).toBe('ENDED')
  })

  it('calculates score needed for the 5K review preset', () => {
    expect(getScorePresetDelta(tournament({ currentScore: 1250 }))).toBe(3750)
    expect(getScorePresetDelta(tournament({ currentScore: 6000 }))).toBe(0)
    expect(getScorePresetDelta(undefined)).toBe(5000)
  })
})
