import { describe, expect, it } from 'vitest'

import type { CardPackConfig } from '@/shared/gamification/cardCollections'
import { buildCardPackIssues, hasCardPackErrors, probabilityTotal, validateCardPack } from './CardPackEditor.model'

function pack(overrides: Partial<CardPackConfig> = {}): CardPackConfig {
  return {
    code: 'basic',
    type: 'basic',
    displayName: 'Basic Pack',
    image: '/assets/images/cards/packs/basic.webp',
    cardCount: 3,
    probabilities: {
      star1: 0.5,
      star2: 0.25,
      star3: 0.15,
      star4: 0.08,
      star5: 0.02,
    },
    guaranteedMinStar: 1,
    guaranteedNewCards: 0,
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'frontier-season-1',
    starPrice: null,
    rewardCode: 'pack.basic',
    description: 'Starter card pack.',
    modified_at: '2026-06-10T12:00:00.000Z',
    ...overrides,
  }
}

describe('CardPackEditor model', () => {
  it('accepts a complete card pack', () => {
    const errors = validateCardPack(pack())

    expect(hasCardPackErrors(errors)).toBe(false)
    expect(buildCardPackIssues(errors)).toEqual([])
  })

  it('calculates probability totals', () => {
    expect(probabilityTotal(pack().probabilities)).toBeCloseTo(1)
  })

  it('validates required identity, art, card count, and probability total', () => {
    const errors = validateCardPack(
      pack({
        code: '',
        displayName: '',
        owner: '',
        collectionCode: '',
        image: '',
        cardCount: 0,
        probabilities: {
          star1: 0.2,
          star2: 0.2,
          star3: 0.2,
          star4: 0.2,
          star5: 0.2,
        },
      }),
    )

    expect(errors).toEqual({
      code: 'Code is required.',
      displayName: 'Name is required.',
      owner: 'Owner is required.',
      collectionCode: 'Collection code is required.',
      image: 'Pack image is required.',
      cardCount: 'Card count must be greater than zero.',
    })
  })

  it('projects probability errors into a stable checklist target', () => {
    const issues = buildCardPackIssues(
      validateCardPack(
        pack({
          probabilities: {
            star1: 0.1,
            star2: 0.1,
            star3: 0.1,
            star4: 0.1,
            star5: 0.1,
          },
        }),
      ),
    )

    expect(issues).toContainEqual({
      id: 'probabilities',
      message: 'Star probabilities must add up to 1.0.',
      targetTestId: 'card-pack-probability-star1',
    })
  })
})
