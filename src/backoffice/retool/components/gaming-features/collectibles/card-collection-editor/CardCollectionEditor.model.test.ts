import { describe, expect, it } from 'vitest'

import type { CardCollectionConfig, CardCollectionSetConfig } from '@/shared/gamification/cardCollections'
import {
  buildCardCollectionIssues,
  hasCardCollectionErrors,
  validateCardCollection,
} from './CardCollectionEditor.model'

const BASE_SET: CardCollectionSetConfig = {
  code: 'frontier-trail',
  name: 'Frontier Trail',
  image: '/assets/images/set-icons/frontier-trail.webp',
  baseColor: '#6f4bd8',
  headerImage: '/assets/images/set-headers/frontier-trail.webp',
  cardCount: 9,
  rewardsSummary: 'Complete set reward.',
}

function collection(overrides: Partial<CardCollectionConfig> = {}): CardCollectionConfig {
  return {
    code: 'frontier-season-1',
    name: 'Frontier Season 1',
    status: 'active',
    owner: 'Collectibles',
    season: 1,
    startDate: '2026-06-01',
    endDate: '2026-07-01',
    bannerImage: '/assets/images/cards/banner.webp',
    cardBack: '/assets/images/cards/back.webp',
    description: 'Season album.',
    packCodes: ['basic'],
    modified_at: '2026-06-10T12:00:00.000Z',
    sets: [BASE_SET],
    ...overrides,
  }
}

describe('CardCollectionEditor model', () => {
  it('accepts a complete collection', () => {
    const errors = validateCardCollection(collection())

    expect(hasCardCollectionErrors(errors)).toBe(false)
    expect(buildCardCollectionIssues(errors)).toEqual([])
  })

  it('validates collection identity, season, dates, and required sets', () => {
    const errors = validateCardCollection(
      collection({
        code: '',
        name: '',
        owner: '',
        season: 0,
        startDate: '',
        sets: [],
      }),
    )

    expect(hasCardCollectionErrors(errors)).toBe(true)
    expect(errors.code).toBe('Code is required.')
    expect(errors.name).toBe('Name is required.')
    expect(errors.owner).toBe('Owner is required.')
    expect(errors.season).toBe('Season must be greater than zero.')
    expect(errors.dates).toBe('Start and end dates are required.')
    expect(errors.sets).toBe('At least one set is required.')
  })

  it('validates required fields on each set', () => {
    const errors = validateCardCollection(
      collection({
        sets: [{ ...BASE_SET, code: '', name: '', image: '' }],
      }),
    )

    expect(errors.perSet.get(0)).toEqual({
      code: 'Set code is required.',
      name: 'Set name is required.',
      image: 'Set icon is required.',
    })
  })

  it('projects set errors into checklist issues with stable field targets', () => {
    const issues = buildCardCollectionIssues(
      validateCardCollection(
        collection({
          sets: [{ ...BASE_SET, image: '' }],
        }),
      ),
    )

    expect(issues).toContainEqual({
      id: 'set-0-image',
      message: 'Set icon is required.',
      targetTestId: 'card-collection-set-0-image',
    })
  })
})
