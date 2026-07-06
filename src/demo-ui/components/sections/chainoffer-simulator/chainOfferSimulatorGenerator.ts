import { DURATION_OPTIONS, PRICE_OPTIONS } from '@/app/chainoffer-simulator'
import type { BrandId } from '@/app/brands'
import type { ChainOfferConfig, ChainOfferType, ChainOfferVisualStyle, MapItemConfig } from '@/app/chainoffer-simulator'

type RngFunction = () => number

const PRIMARY_REWARDS = ['gc', 'sc', 'freeSpins'] as const
const ALL_REWARDS = ['gc', 'sc', 'freeSpins', 'collectiblePack', 'avatar'] as const

function pickRandom<T>(items: readonly T[], rng: RngFunction): T {
  const item = items[Math.floor(rng() * items.length)]
  if (item === undefined) throw new Error('pickRandom called on empty array')
  return item
}

function randomInt(min: number, max: number, rng: RngFunction): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function shuffled<T>(items: readonly T[], rng: RngFunction): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const current = result[i]
    const target = result[j]
    if (current === undefined || target === undefined) continue
    result[i] = target
    result[j] = current
  }
  return result
}

function randomRewards(rng: RngFunction): MapItemConfig['rewards'] {
  const count = randomInt(1, 4, rng)
  const first = pickRandom(PRIMARY_REWARDS, rng)
  const remaining = shuffled(
    ALL_REWARDS.filter((reward) => reward !== first),
    rng,
  )
  const picked = new Set([first, ...remaining.slice(0, count - 1)])
  return {
    gc: picked.has('gc'),
    sc: picked.has('sc'),
    freeSpins: picked.has('freeSpins'),
    collectiblePack: picked.has('collectiblePack'),
    avatar: picked.has('avatar'),
  }
}

function purchaseItem(rng: RngFunction): MapItemConfig {
  return { type: 'PURCHASE', price: pickRandom(PRICE_OPTIONS, rng), rewards: randomRewards(rng) }
}

function freeItem(rng: RngFunction): MapItemConfig {
  return { type: 'FREE', rewards: randomRewards(rng) }
}

function mixedItem(rng: RngFunction): MapItemConfig {
  return rng() > 0.3 ? purchaseItem(rng) : freeItem(rng)
}

function purchaseItems(count: number, rng: RngFunction): MapItemConfig[] {
  return Array.from({ length: count }, () => purchaseItem(rng))
}

function figmaDynamicItems(offerType: ChainOfferType, rng: RngFunction): MapItemConfig[] {
  return offerType === 'MULTIOPTIONAL' ? purchaseItems(3, rng) : [purchaseItem(rng), purchaseItem(rng), freeItem(rng)]
}

function figmaItems(offerType: ChainOfferType, brandId: BrandId, rng: RngFunction): MapItemConfig[] {
  if (offerType === 'MULTIOPTIONAL') {
    return purchaseItems(brandId === 'jackpota' ? 3 : 2, rng)
  }

  if (brandId === 'jackpota') {
    return [purchaseItem(rng), purchaseItem(rng), mixedItem(rng)]
  }

  const first = purchaseItem(rng)
  const second = mixedItem(rng)
  const items = rng() > 0.5 ? [first, second] : [second, first]
  if (!items.some((item) => item.type === 'PURCHASE')) {
    items[0] = purchaseItem(rng)
  }
  return items
}

function normalItems(offerType: ChainOfferType, rng: RngFunction, itemCount: number | null): MapItemConfig[] {
  if (offerType === 'MULTIOPTIONAL') return purchaseItems(itemCount ?? 3, rng)
  return Array.from({ length: itemCount ?? randomInt(3, 8, rng) }, () => mixedItem(rng))
}

/**
 * Builds a randomized chain-offer config for the demo simulator quick-start controls.
 *
 * `itemCount` fixes the number of generated items for the normal visual style
 * (null keeps the count random); figma styles ignore it because their layouts
 * are constrained by theme assets.
 */
export function generateRandomChainOfferConfig(
  offerType: ChainOfferType,
  visualStyle: ChainOfferVisualStyle,
  brandId: BrandId,
  itemCount: number | null = null,
  rng: RngFunction = Math.random,
): ChainOfferConfig {
  const items =
    visualStyle === 'figma-dynamic'
      ? figmaDynamicItems(offerType, rng)
      : visualStyle === 'figma'
        ? figmaItems(offerType, brandId, rng)
        : normalItems(offerType, rng, itemCount)

  return {
    offerType,
    durationMinutes: pickRandom(DURATION_OPTIONS, rng),
    items,
    visualStyle,
  }
}
