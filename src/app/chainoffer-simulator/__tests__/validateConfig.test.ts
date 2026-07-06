/**
 * Validation Tests
 *
 * Tests for chain offer configuration validation:
 * - Chain offer validation rules
 * - Multioptional-specific constraints
 */

import { describe, it, expect } from 'vitest'
import { validateConfig, isMultioptionalOffer } from '../utils/validateConfig'
import type { ChainOfferConfig } from '../types'

describe('validateConfig', () => {
  describe('Chain Offer validation', () => {
    it('accepts valid chain offer with mixed FREE and PURCHASE items', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
          { type: 'FREE', rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('accepts chain offer with single FREE item', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('rejects empty items array', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('At least one item is required')
    })

    it('rejects PURCHASE item without price', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'PURCHASE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('price > 0'))).toBe(true)
    })

    it('rejects PURCHASE item with zero price', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 0, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('price > 0'))).toBe(true)
    })
  })

  describe('Multioptional validation', () => {
    it('accepts valid multioptional with all PURCHASE items', () => {
      const config: ChainOfferConfig = {
        offerType: 'MULTIOPTIONAL',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 4.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
          { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('rejects multioptional with only 1 item', () => {
      const config: ChainOfferConfig = {
        offerType: 'MULTIOPTIONAL',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('at least 2 items'))).toBe(true)
    })

    it('rejects multioptional with FREE items', () => {
      const config: ChainOfferConfig = {
        offerType: 'MULTIOPTIONAL',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
          { type: 'FREE', rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('cannot have FREE items'))).toBe(true)
    })
  })

  describe('Common validation', () => {
    it('warns when item has no rewards selected', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('reward type'))).toBe(true)
    })

    it('rejects too many items', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: Array(9)
          .fill(null)
          .map(() => ({
            type: 'FREE' as const,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          })),
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Maximum'))).toBe(true)
    })

    it('rejects zero duration', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 0,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Duration'))).toBe(true)
    })

    it('rejects negative duration', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: -10,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('Duration'))).toBe(true)
    })

    it('rejects negative price on PURCHASE items', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: -5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('price > 0'))).toBe(true)
    })

    it.each([Number.NaN, Number.POSITIVE_INFINITY])('rejects %s price on PURCHASE items', (price) => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          {
            type: 'PURCHASE',
            price,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('price > 0'))).toBe(true)
    })

    it('rejects non-finite duration', () => {
      for (const durationMinutes of [Number.NaN, Number.POSITIVE_INFINITY]) {
        const config: ChainOfferConfig = {
          offerType: 'CHAIN_OFFER',
          durationMinutes,
          items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
        }

        const result = validateConfig(config)
        expect(result.success).toBe(false)
        expect(result.errors.some((e) => e.includes('Duration'))).toBe(true)
      }
    })

    it('treats collectiblePack-only reward as a valid reward selection', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: true } }],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('treats avatarFrame-only reward as a valid reward selection', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          {
            type: 'FREE',
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false, avatarFrame: true },
          },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('collects multiple errors from different items', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 0, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
          { type: 'FREE', rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false } },
        ],
      }

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      // Should have at least 2 errors: price=0 and no rewards
      expect(result.errors.length).not.toBeLessThan(2)
    })
  })

  describe('isMultioptionalOffer', () => {
    it('returns true for MULTIOPTIONAL', () => {
      const config: ChainOfferConfig = {
        offerType: 'MULTIOPTIONAL',
        durationMinutes: 15,
        items: [
          { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
          { type: 'PURCHASE', price: 19.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
        ],
      }
      expect(isMultioptionalOffer(config)).toBe(true)
    })

    it('returns false for CHAIN_OFFER', () => {
      const config: ChainOfferConfig = {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      }
      expect(isMultioptionalOffer(config)).toBe(false)
    })
  })
})
