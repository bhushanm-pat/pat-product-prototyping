import { describe, expect, it } from 'vitest'
import type { BOInstantOfferCampaign } from '@/backoffice/data/offers/instantOfferTypes'
import {
  DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS,
  filterAndSortInstantOfferCampaigns,
  getInstantOfferCampaignRows,
} from '@/backoffice/components/pages/instant-offers/instantOffersViewModel'

const makeCampaign = (overrides: Partial<BOInstantOfferCampaign>): BOInstantOfferCampaign => ({
  id: 1,
  code: 'campaign-alpha',
  name: 'Campaign Alpha',
  startDate: '2026-01-10T12:00:00.000Z',
  endDate: null,
  isActive: true,
  settings: {
    cooldownMinutes: 60,
    dailyCap: 3,
    totalCap: null,
    validityWindowHours: 24,
    claimExpirySeconds: 30,
  },
  tierConfigs: [
    {
      lowerBound: 0,
      upperBound: 10,
      linkedOfferTemplateCode: 'WELCOME_FIRST_100',
      title: 'Starter',
      tagline: 'START',
      ttlSeconds: 30,
    },
  ],
  createdAt: '2026-01-01T12:00:00.000Z',
  modifiedAt: '2026-01-03T12:00:00.000Z',
  createdBy: 'admin@example.com',
  ...overrides,
})

describe('instantOffersViewModel', () => {
  it('filters campaigns by trimmed search and status', () => {
    const campaigns = [
      makeCampaign({ id: 1, name: 'Flash Pilot', code: 'flash-one', isActive: true }),
      makeCampaign({ id: 2, name: 'Spring Campaign', code: 'spring-two', isActive: false }),
    ]

    expect(
      filterAndSortInstantOfferCampaigns(campaigns, {
        ...DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS,
        search: ' spring ',
        status: 'inactive',
      }).map((campaign) => campaign.id),
    ).toEqual([2])
  })

  it('sorts active campaigns before inactive campaigns, then by newest modified date', () => {
    const campaigns = [
      makeCampaign({ id: 1, isActive: false, modifiedAt: '2026-02-01T12:00:00.000Z' }),
      makeCampaign({ id: 2, isActive: true, modifiedAt: '2026-01-01T12:00:00.000Z' }),
      makeCampaign({ id: 3, isActive: false, modifiedAt: '2026-03-01T12:00:00.000Z' }),
    ]

    expect(
      filterAndSortInstantOfferCampaigns(campaigns, DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS).map((c) => c.id),
    ).toEqual([2, 3, 1])
  })

  it('builds display rows for campaign tables', () => {
    const rows = getInstantOfferCampaignRows([
      makeCampaign({
        id: 9,
        code: 'instant-code',
        name: 'Instant Code Campaign',
        startDate: '2026-05-01T12:00:00.000Z',
        endDate: null,
        isActive: false,
        tierConfigs: [
          {
            lowerBound: 0,
            upperBound: 5,
            linkedOfferTemplateCode: 'DAILY_DEAL_200',
            title: 'Small',
            tagline: 'SMALL',
            ttlSeconds: 20,
          },
          {
            lowerBound: 5,
            upperBound: 20,
            linkedOfferTemplateCode: 'STANDARD_500',
            title: 'Medium',
            tagline: 'MED',
            ttlSeconds: 30,
          },
        ],
        createdAt: '2026-04-01T12:00:00.000Z',
        modifiedAt: '2026-04-15T12:00:00.000Z',
      }),
    ])

    expect(rows).toEqual([
      {
        editId: 9,
        name: 'Instant Code Campaign',
        code: 'instant-code',
        startDate: '5/1/2026',
        endDate: '-',
        status: { variant: 'secondary', label: 'Inactive' },
        tiers: '2',
        createdAt: '4/1/2026',
        modifiedAt: '4/15/2026',
      },
    ])
  })
})
