/**
 * Instant Offer Mock Data
 * 3 mock campaigns + purchase offer template options for the editor dropdown.
 */

import type { BOInstantOfferCampaign, BOPurchaseOfferOption } from '@/backoffice/data/offers/instantOfferTypes'

/** Purchase offer templates available for linking in tier configs */
export const instantOfferTemplateOptions: BOPurchaseOfferOption[] = [
  { code: 'WELCOME_FIRST_100', price: 4.99, currency: 'USD', label: 'Welcome $4.99 (25K GC + 3 SC)' },
  { code: 'STANDARD_500', price: 14.99, currency: 'USD', label: 'Standard $14.99 (75K GC + 8 SC)' },
  { code: 'VIP_PREMIUM_1000', price: 49.99, currency: 'USD', label: 'VIP Premium $49.99 (200K GC + 20 SC)' },
  { code: 'DAILY_DEAL_200', price: 2.99, currency: 'USD', label: 'Daily Deal $2.99 (10K GC + 1 SC)' },
  { code: 'MEGA_PACK_2000', price: 99.99, currency: 'USD', label: 'Mega Pack $99.99 (500K GC + 50 SC)' },
]

export const instantOfferCampaigns: BOInstantOfferCampaign[] = [
  {
    id: 1,
    code: '8b3e9f10-7c2d-4f8a-9d1e-2a3b4c5d6e7f',
    name: 'Flash MVP Test',
    startDate: '2026-03-01T00:00:00Z',
    endDate: null,
    isActive: true,
    settings: { cooldownMinutes: 60, dailyCap: 3, totalCap: null, validityWindowHours: 24, claimExpirySeconds: 30 },
    tierConfigs: [
      {
        lowerBound: 0,
        upperBound: 5,
        linkedOfferTemplateCode: 'DAILY_DEAL_200',
        title: 'Quick Deal',
        tagline: 'LIMITED TIME!',
        ttlSeconds: 30,
      },
      {
        lowerBound: 5,
        upperBound: 15,
        linkedOfferTemplateCode: 'WELCOME_FIRST_100',
        title: 'Flash Sale',
        tagline: 'EXCLUSIVE!',
        ttlSeconds: 30,
      },
      {
        lowerBound: 15,
        upperBound: 50,
        linkedOfferTemplateCode: 'STANDARD_500',
        title: 'VIP Flash',
        tagline: 'VIP EXCLUSIVE!',
        ttlSeconds: 30,
      },
    ],
    createdAt: '2026-02-15T10:00:00Z',
    modifiedAt: '2026-02-28T14:30:00Z',
    createdBy: 'admin@playfame.com',
  },
  {
    id: 2,
    code: '4a1c5e22-3d6b-49f7-b8e1-7f2a8c9b4d5e',
    name: 'Spring Campaign',
    startDate: '2026-04-01T00:00:00Z',
    endDate: '2026-04-30T23:59:59Z',
    isActive: false,
    settings: { cooldownMinutes: 45, dailyCap: 5, totalCap: 20, validityWindowHours: 48, claimExpirySeconds: 30 },
    tierConfigs: [
      {
        lowerBound: 0,
        upperBound: 3,
        linkedOfferTemplateCode: 'DAILY_DEAL_200',
        title: 'Spring Start',
        tagline: 'SPRING DEAL!',
        ttlSeconds: 20,
      },
      {
        lowerBound: 3,
        upperBound: 10,
        linkedOfferTemplateCode: 'WELCOME_FIRST_100',
        title: 'Spring Bloom',
        tagline: 'BLOOMING DEAL!',
        ttlSeconds: 25,
      },
      {
        lowerBound: 10,
        upperBound: 25,
        linkedOfferTemplateCode: 'STANDARD_500',
        title: 'Spring Rush',
        tagline: 'HOT DEAL!',
        ttlSeconds: 30,
      },
      {
        lowerBound: 25,
        upperBound: 60,
        linkedOfferTemplateCode: 'VIP_PREMIUM_1000',
        title: 'Spring VIP',
        tagline: 'VIP SPRING!',
        ttlSeconds: 30,
      },
      {
        lowerBound: 60,
        upperBound: 100,
        linkedOfferTemplateCode: 'MEGA_PACK_2000',
        title: 'Spring Mega',
        tagline: 'MEGA SPRING!',
        ttlSeconds: 45,
      },
    ],
    createdAt: '2026-03-01T09:00:00Z',
    modifiedAt: '2026-03-01T09:00:00Z',
    createdBy: 'marketing@playfame.com',
  },
  {
    id: 3,
    code: '2f9d6a44-8e0b-4c3a-9f1d-5b6c7e8a9d0f',
    name: 'February Pilot',
    startDate: '2026-02-01T00:00:00Z',
    endDate: '2026-02-28T23:59:59Z',
    isActive: false,
    settings: { cooldownMinutes: 120, dailyCap: 2, totalCap: 10, validityWindowHours: 12, claimExpirySeconds: 30 },
    tierConfigs: [
      {
        lowerBound: 0,
        upperBound: 10,
        linkedOfferTemplateCode: 'WELCOME_FIRST_100',
        title: 'Pilot Deal',
        tagline: 'TEST OFFER',
        ttlSeconds: 30,
      },
      {
        lowerBound: 10,
        upperBound: 50,
        linkedOfferTemplateCode: 'STANDARD_500',
        title: 'Pilot Premium',
        tagline: 'PILOT VIP!',
        ttlSeconds: 30,
      },
    ],
    createdAt: '2026-01-20T11:00:00Z',
    modifiedAt: '2026-02-28T23:59:59Z',
    createdBy: 'admin@playfame.com',
  },
]

/** Look up a campaign by ID */
export function getInstantOfferCampaign(id: number): BOInstantOfferCampaign | undefined {
  return instantOfferCampaigns.find((c) => c.id === id)
}
