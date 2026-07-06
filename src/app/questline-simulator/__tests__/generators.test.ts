/**
 * Generator Tests
 *
 * Tests for RNG, target generation, reward generation, and text generation.
 */

import { describe, it, expect } from 'vitest'
import { nth } from '@/tests/setup'
import { createRng, randomInt } from '../utils/generators/createRng'
import { generatePlayTarget, generateWagerTarget, generateWinTarget } from '../utils/generators/generateTargets'
import {
  generateRewards,
  generateGcAmount,
  generateScAmount,
  generateFreeSpinsAmount,
} from '../utils/generators/generateRewards'
import { generateQuestTitle, generateQuestDescription, generateProgressLabel } from '../utils/generators/generateText'
import {
  PLAY_TARGET_RANGE,
  WAGER_TARGET_RANGE,
  WIN_TARGET_RANGE,
  GC_REWARD_RANGE,
  SC_REWARD_RANGE,
  FREE_SPINS_REWARD_RANGE,
} from '../constants'

describe('createRng', () => {
  it('produces deterministic output with same seed', () => {
    const rng1 = createRng(12345)
    const rng2 = createRng(12345)

    const values1 = [rng1(), rng1(), rng1()]
    const values2 = [rng2(), rng2(), rng2()]

    expect(values1).toEqual(values2)
  })

  it('produces different output with different seeds', () => {
    const rng1 = createRng(12345)
    const rng2 = createRng(67890)

    expect(rng1()).not.toEqual(rng2())
  })

  it('produces values between 0 and 1', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 100 }, () => rng())
    const outOfRange = values.filter((v) => v < 0 || v > 1)
    expect(outOfRange).toEqual([])
  })
})

describe('randomInt', () => {
  it('produces values within specified range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => randomInt(10, 20, rng))
    const outOfRange = values.filter((v) => v < 10 || v > 20)
    expect(outOfRange).toEqual([])
  })

  it('includes both min and max values', () => {
    // With enough iterations, should hit both boundaries
    const rng = createRng(1)
    const values = new Set<number>()

    for (let i = 0; i < 1000; i++) {
      values.add(randomInt(1, 3, rng))
    }

    expect(values.has(1)).toBe(true)
    expect(values.has(2)).toBe(true)
    expect(values.has(3)).toBe(true)
  })
})

describe('generatePlayTarget', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generatePlayTarget(rng))
    const outOfRange = values.filter((v) => v < PLAY_TARGET_RANGE.min || v > PLAY_TARGET_RANGE.max)
    expect(outOfRange).toEqual([])
  })

  it('is deterministic with seeded RNG', () => {
    const target1 = generatePlayTarget(createRng(100))
    const target2 = generatePlayTarget(createRng(100))

    expect(target1).toBe(target2)
  })
})

describe('generateWagerTarget', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generateWagerTarget(rng))
    const outOfRange = values.filter((v) => v < WAGER_TARGET_RANGE.min || v > WAGER_TARGET_RANGE.max)
    expect(outOfRange).toEqual([])
  })
})

describe('generateWinTarget', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generateWinTarget(rng))
    const outOfRange = values.filter((v) => v < WIN_TARGET_RANGE.min || v > WIN_TARGET_RANGE.max)
    expect(outOfRange).toEqual([])
  })
})

describe('generateGcAmount', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generateGcAmount(rng))
    const outOfRange = values.filter((v) => v < GC_REWARD_RANGE.min || v > GC_REWARD_RANGE.max)
    expect(outOfRange).toEqual([])
  })
})

describe('generateScAmount', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generateScAmount(rng))
    const outOfRange = values.filter((v) => v < SC_REWARD_RANGE.min || v > SC_REWARD_RANGE.max)
    expect(outOfRange).toEqual([])
  })
})

describe('generateFreeSpinsAmount', () => {
  it('generates values within expected range', () => {
    const rng = createRng(42)
    const values = Array.from({ length: 50 }, () => generateFreeSpinsAmount(rng))
    const outOfRange = values.filter((v) => v < FREE_SPINS_REWARD_RANGE.min || v > FREE_SPINS_REWARD_RANGE.max)
    expect(outOfRange).toEqual([])
  })
})

describe('generateRewards', () => {
  it('returns empty array when no rewards enabled', () => {
    const rewards = generateRewards({ gc: false, sc: false, freeSpins: false, collectiblePack: false })
    expect(rewards).toEqual([])
  })

  it('returns GC reward when gc enabled', () => {
    const rng = createRng(42)
    const rewards = generateRewards({ gc: true, sc: false, freeSpins: false, collectiblePack: false }, rng)

    expect(rewards).toHaveLength(1)
    expect(nth(rewards, 0).type).toBe('GC')
    expect(nth(rewards, 0).amount > 0).toBe(true)
  })

  it('returns SC reward when sc enabled', () => {
    const rng = createRng(42)
    const rewards = generateRewards({ gc: false, sc: true, freeSpins: false, collectiblePack: false }, rng)

    expect(rewards).toHaveLength(1)
    expect(nth(rewards, 0).type).toBe('SC')
  })

  it('returns FREE_SPINS reward when freeSpins enabled', () => {
    const rng = createRng(42)
    const rewards = generateRewards({ gc: false, sc: false, freeSpins: true, collectiblePack: false }, rng)

    expect(rewards).toHaveLength(1)
    expect(nth(rewards, 0).type).toBe('FREE_SPINS')
  })

  it('returns multiple rewards when multiple enabled', () => {
    const rng = createRng(42)
    const rewards = generateRewards({ gc: true, sc: true, freeSpins: true, collectiblePack: false }, rng)

    expect(rewards).toHaveLength(3)
    expect(rewards.map((r) => r.type)).toEqual(['GC', 'SC', 'FREE_SPINS'])
  })

  it('returns avatar frame reward when avatarFrame enabled', () => {
    const rewards = generateRewards(
      { gc: false, sc: false, freeSpins: false, collectiblePack: false, avatarFrame: true },
      () => 0,
    )

    expect(rewards).toHaveLength(1)
    expect(nth(rewards, 0)).toMatchObject({ type: 'AVATAR_FRAME', amount: 1, frameId: 'finisher' })
  })

  it('is deterministic with seeded RNG', () => {
    const rewards1 = generateRewards({ gc: true, sc: true, freeSpins: true, collectiblePack: false }, createRng(42))
    const rewards2 = generateRewards({ gc: true, sc: true, freeSpins: true, collectiblePack: false }, createRng(42))

    expect(rewards1).toEqual(rewards2)
  })
})

describe('generateQuestTitle', () => {
  it('generates title with quest number for PLAY event', () => {
    const title = generateQuestTitle('PLAY', 0)
    expect(title).toBe('Quest 1: Spin Master')
  })

  it('generates title with quest number for WAGER event', () => {
    const title = generateQuestTitle('WAGER', 2)
    expect(title).toBe('Quest 3: High Roller')
  })

  it('generates title with quest number for WIN event', () => {
    const title = generateQuestTitle('WIN', 4)
    expect(title).toBe('Quest 5: Lucky Winner')
  })
})

describe('generateQuestDescription', () => {
  it('generates actionable description for PLAY event', () => {
    const description = generateQuestDescription('PLAY', 50)
    expect(description).toBe('Spin 50 times in SC mode')
  })

  it('generates actionable description for WAGER event', () => {
    const description = generateQuestDescription('WAGER', 1000)
    expect(description).toBe('Wager SC 1000 in SC mode')
  })

  it('generates actionable description for WIN event', () => {
    const description = generateQuestDescription('WIN', 250)
    expect(description).toBe('Win SC 250 in SC mode')
  })
})

describe('generateProgressLabel', () => {
  it('generates label for PLAY progress', () => {
    const label = generateProgressLabel(23, 50, 'PLAY')
    expect(label).toBe('23/50 spins')
  })

  it('generates label for WAGER progress', () => {
    const label = generateProgressLabel(500, 1000, 'WAGER')
    expect(label).toBe('500/1000 SC')
  })

  it('generates label for WIN progress', () => {
    const label = generateProgressLabel(75, 200, 'WIN')
    expect(label).toBe('75/200 SC')
  })

  it('floors fractional current values', () => {
    const label = generateProgressLabel(23.7, 50, 'PLAY')
    expect(label).toBe('23/50 spins')
  })
})
