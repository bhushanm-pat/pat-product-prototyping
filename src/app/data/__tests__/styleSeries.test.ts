import { describe, expect, it } from 'vitest'
import {
  computeBestThree,
  computeSeriesRank,
  computeStagePlacement,
  getAbsoluteDay,
  getBotSeriesScores,
  getDeckForDay,
  getStageBots,
  getStageDecks,
  getStageEndMs,
  getUtcDayIndex,
  getWeekKey,
  getWeekStartAbsoluteDay,
  isStyleSeriesSupported,
  MIN_STAGE_SPIN_SC,
  seriesPointsFor,
  seriesPrizeFor,
  STAGE_BOT_COUNT,
  stagePointsForSpin,
  stagePrizeFor,
  type StyleSeriesStageResult,
} from '@/app/data/prototypes/styleSeries'

function makeResult(seriesPoints: number): StyleSeriesStageResult {
  return { dayIndex: 0, deckId: 'fast-spins', points: 100, placement: 5, seriesPoints, prizeGC: 0, prizePack: null }
}

describe('styleSeries calendar math', () => {
  it('maps UTC weekdays to Monday-based indexes', () => {
    expect(getUtcDayIndex(new Date('2026-06-01T00:00:00Z'))).toBe(0) // Monday
    expect(getUtcDayIndex(new Date('2026-06-06T12:00:00Z'))).toBe(5) // Saturday
    expect(getUtcDayIndex(new Date('2026-06-07T23:59:59Z'))).toBe(6) // Sunday
  })

  it('keeps a single weekKey across one ISO week and changes at Monday 00:00 UTC', () => {
    const sunday = new Date('2026-06-07T23:59:59Z')
    const monday = new Date('2026-06-08T00:00:00Z')
    expect(getWeekKey(sunday)).toBe(getWeekKey(new Date('2026-06-01T00:00:00Z')))
    expect(getWeekKey(monday)).not.toBe(getWeekKey(sunday))
  })

  it('computes ISO week numbers across year boundaries', () => {
    // 2026-01-01 is a Thursday → ISO week 1 of 2026
    expect(getWeekKey(new Date('2026-01-01T00:00:00Z'))).toBe('2026-W01')
    // 2027-01-01 is a Friday → still ISO week 53 of 2026
    expect(getWeekKey(new Date('2027-01-01T00:00:00Z'))).toBe('2026-W53')
  })

  it('derives week start and stage end from absolute days', () => {
    const now = new Date('2026-06-06T15:30:00Z') // Saturday
    expect(getWeekStartAbsoluteDay(now)).toBe(getAbsoluteDay(new Date('2026-06-01T00:00:00Z')))
    expect(getStageEndMs(now)).toBe(new Date('2026-06-07T00:00:00Z').getTime())
  })
})

describe('styleSeries deck rotation', () => {
  it('is unsupported on playfame and supported on target brands', () => {
    expect(isStyleSeriesSupported('playfame')).toBe(false)
    for (const brand of ['ace', 'spindoo', 'jackpota', 'megabonanza'] as const) {
      expect(isStyleSeriesSupported(brand)).toBe(true)
    }
  })

  it('returns only decks with distinct game sets per target brand', () => {
    for (const brand of ['ace', 'spindoo', 'jackpota', 'megabonanza'] as const) {
      const decks = getStageDecks(brand)
      expect(decks.map((deck) => deck.id)).toContain('fast-spins')
      const signatures = decks.map((deck) =>
        deck.games
          .map((game) => game.code)
          .sort()
          .join('|'),
      )
      expect(new Set(signatures).size).toBe(signatures.length)
    }
  })

  it('rotates continuously so consecutive days differ when 2+ decks exist', () => {
    const decks = getStageDecks('jackpota')
    const today = getDeckForDay('jackpota', 100)
    const tomorrow = getDeckForDay('jackpota', 101)
    expect(today?.id).toBe(decks[100 % decks.length]?.id)
    if (decks.length > 1) {
      expect(today?.id).not.toBe(tomorrow?.id)
    }
    // Same absolute day always resolves the same deck
    expect(getDeckForDay('jackpota', 100)?.id).toBe(today?.id)
  })
})

describe('styleSeries bots', () => {
  it('generates a deterministic field per brand and week', () => {
    const a = getStageBots('jackpota', '2026-W23')
    const b = getStageBots('jackpota', '2026-W23')
    expect(a).toEqual(b)
    expect(a).toHaveLength(STAGE_BOT_COUNT)
    expect(a[0]?.stageScores).toHaveLength(7)
  })

  it('changes the field across weeks and brands', () => {
    const base = getStageBots('jackpota', '2026-W23')
    expect(getStageBots('jackpota', '2026-W24')).not.toEqual(base)
    expect(getStageBots('ace', '2026-W23')).not.toEqual(base)
  })

  it('masks bot names', () => {
    for (const bot of getStageBots('megabonanza', '2026-W23')) {
      expect(bot.name).toMatch(/^.{3}\*\*\*$/)
    }
  })
})

describe('styleSeries scoring', () => {
  it('rejects spins below the minimum spin amount', () => {
    expect(stagePointsForSpin(MIN_STAGE_SPIN_SC - 0.01, 50)).toBe(0)
  })

  it('scores by the tournament formula', () => {
    expect(stagePointsForSpin(2, 10)).toBe(2 * 10 + 10 * 5)
    expect(stagePointsForSpin(0.2, 0)).toBe(2)
  })

  it('rejects invalid spin math', () => {
    expect(stagePointsForSpin(Number.NaN, 10)).toBe(0)
    expect(stagePointsForSpin(2, Number.POSITIVE_INFINITY)).toBe(0)
    expect(stagePointsForSpin(2, -1)).toBe(0)
  })

  it('computes placement against the bot field and null for zero points', () => {
    const bots = getStageBots('jackpota', '2026-W23')
    expect(computeStagePlacement(0, bots, 0)).toBeNull()
    expect(computeStagePlacement(1_000_000, bots, 0)).toBe(1)
    const last = computeStagePlacement(1, bots, 0)
    expect(last).toBe(bots.filter((bot) => (bot.stageScores[0] ?? 0) > 1).length + 1)
  })
})

describe('styleSeries prize tables', () => {
  it('maps stage placements to disclosed prizes', () => {
    expect(stagePrizeFor(1)).toEqual({ gc: 5000, pack: 'basic' })
    expect(stagePrizeFor(3)).toEqual({ gc: 2500, pack: 'basic' })
    expect(stagePrizeFor(10)).toEqual({ gc: 1000, pack: null })
    expect(stagePrizeFor(11)).toEqual({ gc: 0, pack: null })
    expect(stagePrizeFor(null)).toEqual({ gc: 0, pack: null })
  })

  it('maps placements to series points with entered floor', () => {
    expect(seriesPointsFor(1)).toBe(100)
    expect(seriesPointsFor(2)).toBe(80)
    expect(seriesPointsFor(7)).toBe(60)
    expect(seriesPointsFor(15)).toBe(40)
    expect(seriesPointsFor(99)).toBe(20)
    expect(seriesPointsFor(null)).toBe(0)
  })

  it('keeps SC exposure inside the disclosed top ladder budget', () => {
    expect(seriesPrizeFor(1, true).sc).toBe(25)
    expect(seriesPrizeFor(2, true).sc).toBe(10)
    expect(seriesPrizeFor(3, true).sc).toBe(10)
    expect(seriesPrizeFor(4, true).sc).toBe(0)
    expect(seriesPrizeFor(26, true)).toEqual({ gc: 2500, pack: null, sc: 0 })
    expect(seriesPrizeFor(1, false)).toEqual({ gc: 0, pack: null, sc: 0 })
  })
})

describe('styleSeries best-3', () => {
  it('counts only the best three results', () => {
    const { bestThree, seriesScore } = computeBestThree([20, 100, 60, 80, 40].map(makeResult))
    expect(bestThree).toEqual([100, 80, 60])
    expect(seriesScore).toBe(240)
  })

  it('handles fewer than three results without penalty structure', () => {
    const { bestThree, seriesScore } = computeBestThree([80, 40].map(makeResult))
    expect(bestThree).toEqual([80, 40])
    expect(seriesScore).toBe(120)
  })

  it('ranks the player against deterministic bot series scores', () => {
    const bots = getStageBots('jackpota', '2026-W23')
    const botScores = getBotSeriesScores(bots, 6)
    expect(botScores).toHaveLength(STAGE_BOT_COUNT)
    expect(computeSeriesRank(1_000_000, botScores)).toBe(1)
    expect(computeSeriesRank(-1, botScores)).toBe(botScores.filter((score) => score > -1).length + 1)
  })
})
