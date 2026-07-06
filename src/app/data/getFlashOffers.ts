/**
 * Instant (Flash) Offer Mock Data
 *
 * Mock purchase offer templates (OfferInfo-style), a sample campaign with
 * tier configs, and a resolver that reads values from the linked template.
 */

import type {
  PurchaseOfferTemplate,
  InstantOfferCampaign,
  TierOfferConfig,
  ResolvedFlashOffer,
  RewardItem,
} from '@/app/types/flash-offer'

type RngFunction = () => number

/* ============================================
   MOCK PURCHASE OFFER TEMPLATES
   These represent existing offers in the payment system's offer_templates table.
   ============================================ */

const PURCHASE_OFFER_TEMPLATES: PurchaseOfferTemplate[] = [
  {
    code: 'DAILY_DEAL_200',
    price: 2.99,
    oldPrice: 5.99,
    currency: 'USD',
    gcAmount: 10_000,
    scAmount: 1,
  },
  {
    code: 'WELCOME_FIRST_100',
    price: 4.99,
    oldPrice: 9.99,
    currency: 'USD',
    gcAmount: 25_000,
    scAmount: 3,
  },
  {
    code: 'STANDARD_500',
    price: 14.99,
    oldPrice: 29.99,
    currency: 'USD',
    gcAmount: 75_000,
    scAmount: 8,
    tags: ['10 Free Spins'],
  },
  {
    code: 'VIP_PREMIUM_1000',
    price: 49.99,
    oldPrice: 99.99,
    currency: 'USD',
    gcAmount: 200_000,
    scAmount: 20,
    tags: ['10 Free Spins'],
    externalRewardCode: 'RR_MYSTERY_CHEST_001',
  },
  {
    code: 'MEGA_PACK_2000',
    price: 99.99,
    oldPrice: 199.99,
    currency: 'USD',
    gcAmount: 500_000,
    scAmount: 50,
    tags: ['25 Free Spins'],
    externalRewardCode: 'RR_MEGA_VAULT_001',
  },
]

/** Look up a purchase offer template by code. */
function findOfferTemplate(code: string): PurchaseOfferTemplate | undefined {
  return PURCHASE_OFFER_TEMPLATES.find((t) => t.code === code)
}

/** Parse free spins count from template tags (e.g. "10 Free Spins" -> 10). */
function parseFreeSpins(tags?: string[]): number | undefined {
  if (!tags) return undefined
  for (const tag of tags) {
    const match = tag.match(/^(\d+)\s+Free Spins$/i)
    if (match?.[1]) return parseInt(match[1])
  }
  return undefined
}

/* ============================================
   MOCK CAMPAIGN
   ============================================ */

const MVP_TEST_CAMPAIGN: InstantOfferCampaign = {
  code: '8b3e9f10-7c2d-4f8a-9d1e-2a3b4c5d6e7f',
  name: 'Flash MVP Test',
  startDate: '2026-03-01T00:00:00Z',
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
}

const CAMPAIGNS: InstantOfferCampaign[] = [MVP_TEST_CAMPAIGN]

/* ============================================
   RESOLUTION
   ============================================ */

/** Find the campaign active at the given date. */
function findActiveCampaign(now: Date = new Date()): InstantOfferCampaign | undefined {
  return CAMPAIGNS.find((c) => {
    const start = new Date(c.startDate)
    const end = c.endDate ? new Date(c.endDate) : null
    return c.isActive && now >= start && (!end || now <= end)
  })
}

/** Abbreviate large numbers: 1500→1.5K, 200000→200K, 1000000→1M. Max 1 decimal. */
function abbreviateNumber(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000
    return m % 1 === 0 ? String(m) + 'M' : String(parseFloat(m.toFixed(1))) + 'M'
  }
  if (n >= 1_000) {
    const k = n / 1_000
    return k % 1 === 0 ? String(k) + 'K' : String(parseFloat(k.toFixed(1))) + 'K'
  }
  return String(n)
}

/** Format SC: drop trailing .00, keep meaningful decimals. */
function formatSCAmount(n: number): string {
  if (Number.isInteger(n)) return String(n)
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** Build the rewards array from template fields. */
function buildRewards(baseOffer: PurchaseOfferTemplate): RewardItem[] {
  const rewards: RewardItem[] = []

  rewards.push({
    type: 'gc',
    label: 'Gold Coins',
    amount: 'GC ' + abbreviateNumber(baseOffer.gcAmount),
    icon: '/assets/images/icons/goldcoins.webp',
  })

  rewards.push({
    type: 'sc',
    label: 'Free Sweepstake Coins',
    amount: 'SC ' + formatSCAmount(baseOffer.scAmount),
    icon: '/assets/images/icons/sc.webp',
  })

  const freeSpins = parseFreeSpins(baseOffer.tags)
  if (freeSpins != null && freeSpins > 0) {
    rewards.push({
      type: 'free-spins',
      label: 'Free Spins',
      amount: String(freeSpins),
      icon: '/assets/images/rewards/free-spins.webp',
    })
  }

  if (baseOffer.externalRewardCode) {
    rewards.push({
      type: 'random-reward',
      label: 'Mystery Chest',
      amount: '1',
      icon: '/assets/images/random-rewards/wheel/present.webp',
    })
  }

  return rewards
}

/** Resolve a tier config against its linked purchase offer template. */
function resolveTierConfig(
  tierConfig: TierOfferConfig,
  tierIndex: number,
  baseOffer: PurchaseOfferTemplate,
  campaign: InstantOfferCampaign,
): ResolvedFlashOffer {
  const instanceId = `io_${campaign.code.slice(0, 8)}_${String(tierIndex)}`

  return {
    instanceId,
    offerCode: baseOffer.code,
    templateCode: baseOffer.code,
    title: tierConfig.title,
    tagline: tierConfig.tagline,
    gcAmount: baseOffer.gcAmount,
    scAmount: baseOffer.scAmount,
    price: baseOffer.price,
    currency: baseOffer.currency,
    oldPrice: baseOffer.oldPrice,
    freeSpins: parseFreeSpins(baseOffer.tags),
    hasRandomReward: !!baseOffer.externalRewardCode,
    rewards: buildRewards(baseOffer),
    ttlSeconds: tierConfig.ttlSeconds,
    tier: tierIndex,
    tierIndex,
    lowerBound: tierConfig.lowerBound,
    upperBound: tierConfig.upperBound,
    campaignCode: campaign.code,
    validityWindowHours: campaign.settings.validityWindowHours,
    claimExpirySeconds: campaign.settings.claimExpirySeconds,
  }
}

/** Resolve a flash offer for the given tier index. */
export function resolveFlashOffer(tierIndex: number, now: Date = new Date()): ResolvedFlashOffer | null {
  const campaign = findActiveCampaign(now)
  if (!campaign) return null

  const tierConfig = campaign.tierConfigs[tierIndex]
  if (!tierConfig) return null

  const baseOffer = findOfferTemplate(tierConfig.linkedOfferTemplateCode)
  if (!baseOffer) return null

  return resolveTierConfig(tierConfig, tierIndex, baseOffer, campaign)
}

/** Resolve the first matching tier for a user's last successful purchase price. */
export function resolveFlashOfferForLastPurchasePrice(
  lastPurchasePrice: number,
  now: Date = new Date(),
): ResolvedFlashOffer | null {
  const campaign = findActiveCampaign(now)
  if (!campaign) return null

  const tierIndex = campaign.tierConfigs.findIndex(
    (tierConfig) => lastPurchasePrice >= tierConfig.lowerBound && lastPurchasePrice < tierConfig.upperBound,
  )
  if (tierIndex < 0) return null

  return resolveFlashOffer(tierIndex, now)
}

/** Pick a random flash offer (for mock/demo purposes). */
export function pickRandomFlashOffer(
  now: Date = new Date(),
  rng: RngFunction = Math.random,
): ResolvedFlashOffer | null {
  const campaign = findActiveCampaign(now)
  if (!campaign || campaign.tierConfigs.length === 0) return null

  const randomIndex = Math.floor(rng() * campaign.tierConfigs.length)
  return resolveFlashOffer(randomIndex, now)
}

export { CAMPAIGNS, PURCHASE_OFFER_TEMPLATES, buildRewards, abbreviateNumber, formatSCAmount, findActiveCampaign }
