import { describe, expect, it } from 'vitest'
import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import { nth } from '@/tests/setup'
import { generateMockWinners } from './lotteryWinnerModel'

function queuedRng(values: readonly number[]): () => number {
  let index = 0
  return () => {
    const value = values[index] ?? 0
    index += 1
    return value
  }
}

describe('lotteryWinnerModel', () => {
  const distribution = DEFAULT_LOTTERY_CONFIG.prizeDistribution

  it('generates winners for each position in the distribution', () => {
    const { winners } = generateMockWinners(10000, 100, 10, distribution, null, false, 5)
    expect(winners).toHaveLength(distribution.length)
  })

  it('assigns correct position 1-indexed to each winner', () => {
    const { winners } = generateMockWinners(10000, 100, 10, distribution, null, true, 5)
    winners.forEach((w, i) => {
      expect(w.position).toBe(i + 1)
    })
  })

  it('returns not_participated when user has 0 tickets', () => {
    const { userResult } = generateMockWinners(10000, 100, 10, distribution, null, false, 0)
    expect(userResult.type).toBe('not_participated')
  })

  it('returns lost when forceLose is true and user has tickets', () => {
    const { userResult } = generateMockWinners(10000, 100, 10, distribution, null, true, 5)
    expect(userResult.type).toBe('lost')
  })

  it('returns won at the forced position when forceWinPosition is set', () => {
    const { userResult, winners } = generateMockWinners(10000, 100, 10, distribution, 1, false, 5)
    expect(userResult.type).toBe('won')
    if (userResult.type === 'won') {
      expect(userResult.position).toBe(1)
      expect(userResult.amount).toBe(nth(winners, 0).amount)
    }
  })

  it('marks the forced-win winner as isCurrentUser and displayName "You"', () => {
    const { winners } = generateMockWinners(10000, 100, 10, distribution, 2, false, 5)
    expect(nth(winners, 1).isCurrentUser).toBe(true)
    expect(nth(winners, 1).displayName).toBe('You')
  })

  it('does not mark any winner as current user when forceLose is true', () => {
    const { winners } = generateMockWinners(10000, 100, 10, distribution, 1, true, 5)
    const userWinners = winners.filter((w) => w.isCurrentUser)

    expect(userWinners).toHaveLength(0)
  })

  it('uses injected rng for random user-win simulation', () => {
    const rng = queuedRng([0, 0, 0, 0, 0, 0, 0.01, 0.66])
    const { userResult, winners } = generateMockWinners(10000, 100, 10, [50, 30, 20], null, false, 5, rng)

    expect(userResult).toEqual({ type: 'won', position: 2, amount: 3000, scAmount: 100, freeSpins: 10 })
    expect(nth(winners, 1).displayName).toBe('You')
    expect(nth(winners, 1).isCurrentUser).toBe(true)
  })

  it('distributes prize amounts according to percentages', () => {
    const prizePool = 10000
    const { winners } = generateMockWinners(prizePool, 0, 0, [50, 30, 20], null, true, 5)
    expect(nth(winners, 0).amount).toBe(5000)
    expect(nth(winners, 1).amount).toBe(3000)
    expect(nth(winners, 2).amount).toBe(2000)
  })

  it('gives same scAmount and freeSpins to all winners', () => {
    const { winners } = generateMockWinners(10000, 250, 15, distribution, null, true, 5)
    for (const w of winners) {
      expect(w.scAmount).toBe(250)
      expect(w.freeSpins).toBe(15)
    }
  })
})
