import { describe, expect, it } from 'vitest'
import { validateConfig, isValidConfig } from './validateConfig'
import type { RandomRewardConfig, PrizeConfig } from '../types'

function makeValidConfig(overrides: Partial<RandomRewardConfig> = {}): RandomRewardConfig {
  return {
    theme: 'default',
    name: 'Test Reward',
    durationMinutes: 60,
    prizes: [{ type: 'GC', amount: 1000 }, { type: 'SC', amount: 5 }, { type: 'NO_WIN' }],
    ...overrides,
  }
}

describe('validateConfig', () => {
  it('accepts a valid configuration', () => {
    const result = validateConfig(makeValidConfig())
    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  describe('theme validation', () => {
    it('accepts all valid themes', () => {
      for (const theme of ['default', 'loyalty_wheel', 'playfame_birthday', 'figma_wheel'] as const) {
        const result = validateConfig(makeValidConfig({ theme }))
        expect(result.success).toBe(true)
      }
    })

    it('rejects invalid theme', () => {
      const result = validateConfig(makeValidConfig({ theme: 'nonexistent' as 'default' }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Invalid theme'))).toBe(true)
    })
  })

  describe('name validation', () => {
    it('rejects empty name', () => {
      const result = validateConfig(makeValidConfig({ name: '' }))
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Name is required')
    })

    it('rejects whitespace-only name', () => {
      const result = validateConfig(makeValidConfig({ name: '   ' }))
      expect(result.success).toBe(false)
    })

    it('rejects name over 100 characters', () => {
      const result = validateConfig(makeValidConfig({ name: 'A'.repeat(101) }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('100 characters'))).toBe(true)
    })

    it('accepts name of exactly 100 characters', () => {
      const result = validateConfig(makeValidConfig({ name: 'A'.repeat(100) }))
      expect(result.success).toBe(true)
    })
  })

  describe('duration validation', () => {
    it('rejects duration below minimum (1 minute)', () => {
      const result = validateConfig(makeValidConfig({ durationMinutes: 0 }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('at least'))).toBe(true)
    })

    it('rejects duration above maximum (30 days)', () => {
      const result = validateConfig(makeValidConfig({ durationMinutes: 60 * 24 * 30 + 1 }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('at most'))).toBe(true)
    })

    it('accepts duration at boundaries', () => {
      expect(validateConfig(makeValidConfig({ durationMinutes: 1 })).success).toBe(true)
      expect(validateConfig(makeValidConfig({ durationMinutes: 60 * 24 * 30 })).success).toBe(true)
    })

    it('rejects non-finite duration', () => {
      for (const durationMinutes of [Number.NaN, Number.POSITIVE_INFINITY]) {
        const result = validateConfig(makeValidConfig({ durationMinutes }))
        expect(result.success).toBe(false)
        expect(result.errors.some((e) => e.includes('Duration'))).toBe(true)
      }
    })

    it('rejects invalid animation timing overrides', () => {
      expect(validateConfig(makeValidConfig({ spinDurationMs: Number.NaN })).success).toBe(false)
      expect(validateConfig(makeValidConfig({ spinDurationMs: 0 })).success).toBe(false)
      expect(validateConfig(makeValidConfig({ revealDelayMs: Number.POSITIVE_INFINITY })).success).toBe(false)
      expect(validateConfig(makeValidConfig({ revealDelayMs: -1 })).success).toBe(false)
    })
  })

  describe('prizes validation', () => {
    it('rejects fewer than 3 prizes', () => {
      const result = validateConfig(makeValidConfig({ prizes: [{ type: 'GC', amount: 100 }, { type: 'NO_WIN' }] }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('3'))).toBe(true)
    })

    it('rejects more than 8 prizes', () => {
      const prizes: PrizeConfig[] = Array.from({ length: 9 }, () => ({ type: 'NO_WIN' as const }))
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('8'))).toBe(true)
    })

    it('rejects invalid prize type', () => {
      const prizes: PrizeConfig[] = [
        { type: 'INVALID' as 'GC', amount: 100 },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Invalid type'))).toBe(true)
    })

    it('rejects GC prize with zero amount', () => {
      const prizes: PrizeConfig[] = [{ type: 'GC', amount: 0 }, { type: 'SC', amount: 5 }, { type: 'NO_WIN' }]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('positive amount'))).toBe(true)
    })

    it('rejects amount prizes with non-finite amounts', () => {
      const prizes: PrizeConfig[] = [
        { type: 'GC', amount: Number.NaN },
        { type: 'SC', amount: Number.POSITIVE_INFINITY },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.filter((e) => e.includes('positive amount'))).toHaveLength(2)
    })

    it('rejects FREE_SPINS without freeSpinsCount', () => {
      const prizes: PrizeConfig[] = [{ type: 'FREE_SPINS' }, { type: 'GC', amount: 100 }, { type: 'NO_WIN' }]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('freeSpinsCount'))).toBe(true)
    })

    it('rejects FREE_SPINS with non-finite or fractional count', () => {
      for (const freeSpinsCount of [Number.NaN, Number.POSITIVE_INFINITY, 2.5]) {
        const prizes: PrizeConfig[] = [
          { type: 'FREE_SPINS', freeSpinsCount },
          { type: 'GC', amount: 100 },
          { type: 'NO_WIN' },
        ]
        const result = validateConfig(makeValidConfig({ prizes }))
        expect(result.success).toBe(false)
        expect(result.errors.some((e) => e.includes('freeSpinsCount'))).toBe(true)
      }
    })

    it('rejects PURCHASE_OFFER without valid discount', () => {
      const prizes: PrizeConfig[] = [{ type: 'PURCHASE_OFFER' }, { type: 'GC', amount: 100 }, { type: 'NO_WIN' }]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('discount'))).toBe(true)
    })

    it('rejects PURCHASE_OFFER with discount > 100', () => {
      const prizes: PrizeConfig[] = [
        { type: 'PURCHASE_OFFER', discount: 150 },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
    })

    it('rejects PURCHASE_OFFER with non-finite discount', () => {
      for (const discount of [Number.NaN, Number.POSITIVE_INFINITY]) {
        const prizes: PrizeConfig[] = [
          { type: 'PURCHASE_OFFER', discount },
          { type: 'GC', amount: 100 },
          { type: 'NO_WIN' },
        ]
        const result = validateConfig(makeValidConfig({ prizes }))
        expect(result.success).toBe(false)
        expect(result.errors.some((e) => e.includes('discount'))).toBe(true)
      }
    })

    it('accepts COLLECTIBLE_PACK with valid packType', () => {
      const prizes: PrizeConfig[] = [
        { type: 'COLLECTIBLE_PACK', packType: 'royal_purple' },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(true)
    })

    it('rejects COLLECTIBLE_PACK without valid packType', () => {
      const prizes: PrizeConfig[] = [
        { type: 'COLLECTIBLE_PACK', packType: 'unknown' },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('valid packType'))).toBe(true)
    })

    it('accepts AVATAR_FRAME with valid frameId', () => {
      const prizes: PrizeConfig[] = [
        { type: 'AVATAR_FRAME', frameId: 'champion' },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(true)
    })

    it('rejects AVATAR_FRAME without valid frameId', () => {
      const prizes: PrizeConfig[] = [{ type: 'AVATAR_FRAME' }, { type: 'GC', amount: 100 }, { type: 'NO_WIN' }]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('valid frameId'))).toBe(true)
    })

    it('accepts AVATAR with valid avatarId', () => {
      const prizes: PrizeConfig[] = [
        { type: 'AVATAR', avatarId: 'guy-grin-00001' },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(true)
    })

    it('rejects AVATAR without valid avatarId', () => {
      const prizes: PrizeConfig[] = [
        { type: 'AVATAR', avatarId: 'missing-avatar' },
        { type: 'GC', amount: 100 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('valid avatarId'))).toBe(true)
    })

    it('rejects weight outside 0-100 range', () => {
      const prizes: PrizeConfig[] = [
        { type: 'GC', amount: 100, weight: -1 },
        { type: 'SC', amount: 5 },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Weight'))).toBe(true)
    })

    it('rejects non-finite weight', () => {
      const prizes: PrizeConfig[] = [
        { type: 'GC', amount: 100, weight: Number.NaN },
        { type: 'SC', amount: 5, weight: Number.POSITIVE_INFINITY },
        { type: 'NO_WIN' },
      ]
      const result = validateConfig(makeValidConfig({ prizes }))
      expect(result.success).toBe(false)
      expect(result.errors.filter((e) => e.includes('Weight'))).toHaveLength(2)
    })
  })

  describe('description validation', () => {
    it('allows missing description', () => {
      const result = validateConfig(makeValidConfig())
      expect(result.success).toBe(true)
    })

    it('rejects description over 500 characters', () => {
      const result = validateConfig(makeValidConfig({ description: 'A'.repeat(501) }))
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('500 characters'))).toBe(true)
    })
  })
})

describe('isValidConfig', () => {
  it('returns true for valid config', () => {
    expect(isValidConfig(makeValidConfig())).toBe(true)
  })

  it('returns false for invalid config', () => {
    expect(isValidConfig(makeValidConfig({ name: '' }))).toBe(false)
  })
})
