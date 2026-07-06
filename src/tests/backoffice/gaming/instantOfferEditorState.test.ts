import { describe, expect, it } from 'vitest'
import { instantOfferTemplateOptions } from '@/backoffice/data/offers/instantOfferMockData'
import type { BOInstantOfferCampaign, BOTierOfferConfig } from '@/backoffice/data/offers/instantOfferTypes'
import {
  createNextTierConfig,
  updateTierConfigs,
  validateCampaign,
} from '@/backoffice/components/pages/instant-offers/useInstantOfferEditorState'

const firstTemplateCode = instantOfferTemplateOptions[0]?.code ?? ''

const makeTier = (overrides: Partial<BOTierOfferConfig>): BOTierOfferConfig => ({
  lowerBound: 0,
  upperBound: 10,
  linkedOfferTemplateCode: firstTemplateCode,
  title: 'Tier',
  tagline: 'Deal',
  ttlSeconds: 30,
  ...overrides,
})

const makeCampaign = (overrides: Partial<BOInstantOfferCampaign>): BOInstantOfferCampaign => ({
  id: 1,
  code: 'campaign-code',
  name: 'Campaign',
  startDate: '2026-01-01T12:00:00.000Z',
  endDate: '2026-01-02T12:00:00.000Z',
  isActive: false,
  settings: {
    cooldownMinutes: 60,
    dailyCap: 3,
    totalCap: null,
    validityWindowHours: 24,
    claimExpirySeconds: 30,
  },
  tierConfigs: [makeTier({})],
  createdAt: '2026-01-01T12:00:00.000Z',
  modifiedAt: '2026-01-01T12:00:00.000Z',
  createdBy: 'admin@example.com',
  ...overrides,
})

describe('instantOfferEditorState helpers', () => {
  it('cascades tier upper-bound changes into following tiers', () => {
    const tiers = [makeTier({ lowerBound: 0, upperBound: 10 }), makeTier({ lowerBound: 10, upperBound: 20 })]

    expect(updateTierConfigs(tiers, 0, 'upperBound', 25)).toEqual([
      makeTier({ lowerBound: 0, upperBound: 25 }),
      makeTier({ lowerBound: 25, upperBound: 26 }),
    ])
  })

  it('clamps lower-bound changes to the previous tier upper bound', () => {
    const tiers = [makeTier({ lowerBound: 0, upperBound: 10 }), makeTier({ lowerBound: 10, upperBound: 20 })]

    expect(updateTierConfigs(tiers, 1, 'lowerBound', 5)).toEqual([
      makeTier({ lowerBound: 0, upperBound: 10 }),
      makeTier({ lowerBound: 10, upperBound: 20 }),
    ])
    expect(updateTierConfigs(tiers, 99, 'lowerBound', 5)).toBeNull()
  })

  it('creates the next tier from the previous upper bound', () => {
    expect(createNextTierConfig([makeTier({ lowerBound: 10, upperBound: 25 })])).toEqual({
      lowerBound: 25,
      upperBound: 35,
      linkedOfferTemplateCode: firstTemplateCode,
      title: '',
      tagline: '',
      ttlSeconds: 30,
    })
  })

  it('validates campaign basics, validity window, tier labels, and linked templates', () => {
    expect(validateCampaign(makeCampaign({}))).toEqual([])
    expect(
      validateCampaign(
        makeCampaign({
          name: '',
          startDate: '2026-01-03T12:00:00.000Z',
          endDate: '2026-01-02T12:00:00.000Z',
          settings: {
            cooldownMinutes: 60,
            dailyCap: 3,
            totalCap: null,
            validityWindowHours: 999,
            claimExpirySeconds: 30,
          },
          tierConfigs: [
            makeTier({
              title: '',
              linkedOfferTemplateCode: 'missing-template',
            }),
          ],
        }),
      ),
    ).toEqual([
      'Name is required',
      'Start date must be before end date',
      'Validity window must be between 1 and 168 hours',
      'Tier 1: title is required',
      'Tier 1: linked offer template is inactive, missing, or not a REWARD type',
    ])
  })
})
