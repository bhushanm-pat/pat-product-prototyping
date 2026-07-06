import type { ChainOfferDialogProps, ChainOfferMapItemProps } from '@/app/components/dialogs/ChainOfferDialog'
import type { Reward } from '@/app/types/chainoffer'

// Raw data structure from backend API
interface RawPurchaseOffer {
  gc?: number
  sc?: number
  price?: number
}

interface RawContent {
  offerType?: string
  purchaseOffer?: RawPurchaseOffer
  gcAmount?: number
  scAmount?: number
  freeSpinsAmount?: number
}

interface RawItemType {
  code?: string
}

interface RawMapItem {
  code?: string
  name?: string
  position?: number
  status?: string
  type?: RawItemType
  content?: RawContent[]
}

interface RawMapTypeParams {
  mapListHeader?: {
    stringValue?: string
  }
}

interface RawMapType {
  params?: RawMapTypeParams
}

interface RawChainOfferData {
  mapItems?: RawMapItem[]
  expiresAt?: string
  mapType?: RawMapType
  displayTagline?: string
  displayName?: string
  termUrl?: string
}

// Local background images to use for map items
const localBackgroundImages = [
  '/assets/images/chain-offers/background-1.webp',
  '/assets/images/chain-offers/background-2.webp',
  '/assets/images/chain-offers/background-3.webp',
]

function parseRewards(content: RawContent[] | undefined, itemName: string | undefined): Reward[] {
  const rewards = content?.flatMap(parseContentRewards) ?? []
  addStarsReward(itemName, rewards)
  return rewards
}

function parseContentRewards(content: RawContent): Reward[] {
  if (content.offerType === 'PURCHASE_OFFER' && content.purchaseOffer) {
    return [...positiveReward('GC', content.purchaseOffer.gc), ...positiveReward('SC', content.purchaseOffer.sc)]
  }

  return [
    ...positiveReward('GC', content.gcAmount),
    ...positiveReward('SC', content.scAmount),
    ...positiveReward('FREE_SPINS', content.freeSpinsAmount),
  ]
}

function positiveReward(type: Reward['type'], amount: number | undefined): Reward[] {
  return (amount ?? 0) > 0 ? [{ type, amount: amount ?? 0 }] : []
}

function addStarsReward(itemName: string | undefined, rewards: Reward[]): void {
  if (typeof itemName !== 'string' || rewards.some((reward) => reward.type === 'XP')) return

  const starAmount = parseStarAmount(itemName)
  if (starAmount > 0) rewards.push({ type: 'XP', amount: starAmount })
}

function parseStarAmount(itemName: string): number {
  const starMatch = itemName.match(/([0-9][0-9,]*)\s*Stars?/i)
  return starMatch?.[1] ? parseInt(starMatch[1].replace(/,/g, ''), 10) : 0
}

function extractPurchasePrice(item: RawMapItem): number | undefined {
  if (item.type?.code !== 'PURCHASE') return undefined
  return item.content?.find((content) => content.purchaseOffer)?.purchaseOffer?.price
}

function mapItemStatus(status: string | undefined): ChainOfferMapItemProps['status'] {
  if (status === 'UNLOCKED') return 'UNLOCKED'
  if (status === 'CLAIMED') return 'CLAIMED'
  return 'LOCKED'
}

const DAY_MS = 24 * 3600 * 1000
const DEFAULT_EXPIRY_MS = 6 * DAY_MS
const EXPIRY_CAP_MS = (6 * 24 + 4) * 3600 * 1000
const UNREALISTIC_EXPIRY_DAYS = 10

/**
 * Normalizes backend chain-offer expiry timestamps for demo display.
 */
export function resolveChainOfferEndTime(expiresAt: string | undefined, nowMs = Date.now()): string {
  const defaultExpiry = nowMs + DEFAULT_EXPIRY_MS
  const parsed = expiresAt ? new Date(expiresAt).getTime() : NaN
  const raw = Number.isNaN(parsed) ? defaultExpiry : parsed
  const diffDays = (raw - nowMs) / DAY_MS
  const cappedExpiry = nowMs + EXPIRY_CAP_MS
  return new Date(diffDays > UNREALISTIC_EXPIRY_DAYS ? cappedExpiry : raw).toISOString()
}

/**
 * Transform raw chain offer data into component props format
 */
export function transformChainOfferData(rawData: RawChainOfferData, nowMs = Date.now()): ChainOfferDialogProps {
  const { mapItems = [], expiresAt, mapType, displayTagline, displayName, termUrl } = rawData

  // Use local background images (prefer local over remote URLs from data)
  const backgroundImages: string[] = localBackgroundImages

  const transformedItems: Omit<ChainOfferMapItemProps, 'onButtonClick'>[] = mapItems.map((item, index) => ({
    id: item.code ?? String(item.position ?? index + 1),
    name: item.name ?? '',
    position: item.position ?? index + 1,
    status: mapItemStatus(item.status),
    type: item.type?.code === 'PURCHASE' ? 'PURCHASE' : 'FREE',
    price: extractPurchasePrice(item),
    rewards: parseRewards(item.content, item.name),
    backgroundImage: backgroundImages[index] || backgroundImages[0],
  }))

  return {
    isOpen: true,
    imageSrc:
      mapType?.params?.mapListHeader?.stringValue ||
      'https://storage.googleapis.com/www.playfame.com/images/19082025_PF_STARSHOP_QUEST_HEADER_V4.png',
    // If backend expiry is unrealistically far (e.g., > 10 days) cap to ~6d 4h to mirror production display patterns
    endTime: resolveChainOfferEndTime(expiresAt, nowMs),
    title: displayTagline || displayName,
    items: transformedItems,
    termsUrl: termUrl || '#terms',
    onClose: () => {},
  }
}
