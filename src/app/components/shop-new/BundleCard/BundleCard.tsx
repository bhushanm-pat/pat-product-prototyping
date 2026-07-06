/**
 * BundleCard Component
 *
 * Premium bundle offer card. Each bundle has a distinct visual identity
 * based on its tier. The extras (Free Spins, Card Packs, Wheel) are the
 * STAR of the card — they are displayed as large, colorful feature tiles,
 * not as small text rows.
 *
 * Visual hierarchy:
 *   1. Tier header — loud, distinct gradient per tier
 *   2. GC + SC amounts — what coins you get
 *   3. Extras tiles — THE differentiator, displayed prominently
 *   4. Buy row — savings callout + full price button
 */

import { useBrandId } from '@/app/brands'
import { formatCompactGC, formatGC, formatShopPrice } from '@/app/data/shopNewData'
import type { BundleOffer, WheelReward } from '@/app/types/shopNew'
import { m } from 'motion/react'
import { memo, useCallback, useMemo } from 'react'
import { CountdownTimer } from '../CountdownTimer/CountdownTimer'
import { resolveBundleBrandAssets, type ResolvedBundleBrandAssets } from './bundleBrandAssets'
import './BundleCard.css'

const BADGE_LABELS: Record<string, string> = {
  best_bundle: 'Best Bundle',
  premium: 'VIP',
  // Only honest when the offer carries a real expiresAt (HC-8).
  limited: 'Limited Time',
}

const CARD_PACK_IMAGE: Record<string, string> = {
  common: '/assets/images/cards/packs/card-pack-basic.webp',
  rare: '/assets/images/cards/packs/card-pack-gold.webp',
  epic: '/assets/images/cards/packs/card-pack-royal-purple.webp',
  legendary: '/assets/images/cards/packs/card-pack-diamond.webp',
}

const CARD_PACK_LABEL: Record<string, string> = {
  common: 'Basic Pack',
  rare: 'Gold Pack',
  epic: 'Royal Pack',
  legendary: 'Diamond Pack',
}

export interface BundleCardProps {
  offer: BundleOffer
  onBuy: (offer: BundleOffer) => void
}

interface ExtraChip {
  key: string
  qty: string
  label: string
  detail?: string
  imageSrc: string
  type: 'spins' | 'cards' | 'wheel'
}

function getWheelTopPrizeLabel(offer: BundleOffer): string {
  const comboReward = offer.wheelRewards?.find(
    (reward): reward is Extract<WheelReward, { type: 'gc_sc' }> => reward.type === 'gc_sc',
  )
  if (comboReward) {
    return `${formatCompactGC(comboReward.amount)} GC + ${String(comboReward.scAmount)} Free SC`
  }

  const maxGc = Math.max(
    0,
    ...(offer.wheelRewards ?? []).filter((reward) => reward.type === 'gc').map((reward) => reward.amount),
  )
  const maxSc = Math.max(
    0,
    ...(offer.wheelRewards ?? []).filter((reward) => reward.type === 'sc').map((reward) => reward.amount),
  )
  if (maxGc > 0 && maxSc > 0) return `${formatCompactGC(maxGc)} GC + ${String(maxSc)} Free SC`
  if (maxGc > 0) return `${formatCompactGC(maxGc)} GC`
  if (maxSc > 0) return `${String(maxSc)} Free SC`
  return 'bonus prizes'
}

function useBundleExtras(offer: BundleOffer, brandAssets: ResolvedBundleBrandAssets): ExtraChip[] {
  return useMemo(() => {
    const chips: ExtraChip[] = []

    if (offer.freeSpins > 0) {
      chips.push({
        key: 'spins',
        qty: `${String(offer.freeSpins)}×`,
        label: 'Free SC Spins',
        imageSrc: brandAssets.freeSpinsIcon,
        type: 'spins',
      })
    }

    const packMap = new Map<string, { count: number; cardCount: number; guaranteedRarity: string }>()
    for (const p of offer.cardPacks) {
      const entry = packMap.get(p.rarity)
      if (entry) {
        entry.count += 1
      } else {
        packMap.set(p.rarity, { count: 1, cardCount: p.cardCount, guaranteedRarity: p.guaranteedRarity })
      }
    }
    for (const [rarity, pack] of packMap) {
      chips.push({
        key: `pack-${rarity}`,
        qty: `${String(pack.count)}×`,
        label: pack.count > 1 ? `${CARD_PACK_LABEL[rarity] ?? 'Card Pack'}s` : (CARD_PACK_LABEL[rarity] ?? 'Card Pack'),
        detail: `${String(pack.cardCount)} cards · ${pack.guaranteedRarity} guaranteed`,
        imageSrc: CARD_PACK_IMAGE[rarity] ?? '/assets/images/cards/packs/card-pack-basic.webp',
        type: 'cards',
      })
    }

    if (offer.hasWheel) {
      chips.push({
        key: 'wheel',
        qty: '1×',
        label: brandAssets.wheelName,
        detail: brandAssets.wheelDetail ?? `Top prize: ${getWheelTopPrizeLabel(offer)}`,
        imageSrc: brandAssets.wheelImage,
        type: 'wheel',
      })
    }

    return chips
  }, [brandAssets, offer])
}

function BundleCardComponent({ offer, onBuy }: BundleCardProps) {
  const brandId = useBrandId()
  const brandAssets = useMemo(() => resolveBundleBrandAssets(brandId), [brandId])
  const handleBuy = useCallback(() => {
    onBuy(offer)
  }, [offer, onBuy])
  const extras = useBundleExtras(offer, brandAssets)
  const savings = offer.oldPrice != null ? offer.oldPrice - offer.price : null
  const cardPackFallback =
    CARD_PACK_IMAGE[offer.cardPacks[0]?.rarity ?? 'common'] ?? '/assets/images/shop-new/coin-stack-large-ai.webp'
  const heroImageSrc = brandAssets.heroImageByBackground?.[offer.backgroundKey] ?? cardPackFallback

  const isPrimaryBundle = offer.badge === 'best_bundle'
  const buySubLabel = brandAssets.buySubLabel ?? (isPrimaryBundle ? 'Best bundle' : 'Buy bundle')
  const cardClass = [
    'sn-bundle',
    `sn-bundle--${offer.tier}`,
    `sn-bundle--extras-${String(extras.length)}`,
    isPrimaryBundle && 'sn-bundle--primary',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <m.article
      data-testid='bundle-card-buy'
      className={cardClass}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onClick={handleBuy}
    >
      {/* Header band — distinct per tier */}
      <div className='sn-bundle__header'>
        <div className='sn-bundle__header-text'>
          {offer.badge && (
            <span className={`sn-bundle__badge sn-bundle__badge--${offer.badge}`}>
              {BADGE_LABELS[offer.badge] ?? ''}
            </span>
          )}
          <h3 className='sn-bundle__title'>{offer.title}</h3>
          <div className='sn-bundle__currency-row'>
            <span className='sn-bundle__gc'>{formatGC(offer.goldCoins)}</span>
            <span className='sn-bundle__gc-label'>Gold Coins</span>
          </div>
          {offer.sweepstakeCoins > 0 && (
            <span className='sn-bundle__sc'>+{offer.sweepstakeCoins} Free SC included</span>
          )}
        </div>

        {/* Hero art — card pack or coin image */}
        <div className='sn-bundle__hero-art' aria-hidden='true'>
          <img src={heroImageSrc} alt='' className='sn-bundle__hero-img' loading='lazy' draggable={false} />
        </div>
      </div>

      {/* Extras — compact icon grid (3 columns). SC-bearing extras are
          promotional bonuses: framed FREE, never priced (§10.2). */}
      {extras.length > 0 && (
        <div className='sn-bundle__extras'>
          <span className='sn-bundle__extras-eyebrow'>Included free</span>
          <div className='sn-bundle__extras-grid'>
            {extras.map((chip) => (
              <div key={chip.key} className={`sn-bundle__chip sn-bundle__chip--${chip.type}`}>
                <img src={chip.imageSrc} alt='' className='sn-bundle__chip-icon' draggable={false} />
                <span className='sn-bundle__chip-qty'>{chip.qty}</span>
                <span className='sn-bundle__chip-label'>{chip.label}</span>
                {chip.detail && <span className='sn-bundle__chip-detail'>{chip.detail}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buy row */}
      <div className='sn-bundle__buy-row'>
        {savings !== null && savings > 0 && offer.oldPrice != null && (
          <div className='sn-bundle__savings'>
            {/* Anchor: sum of the separately-priced components (§3.3) */}
            <span className='sn-bundle__save-was'>{formatShopPrice(offer.oldPrice)}</span>
            <span className='sn-bundle__save-amount'>Save {formatShopPrice(savings)}</span>
          </div>
        )}
        <m.button
          data-testid='bundle-card'
          className='sn-bundle__buy'
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation()
            handleBuy()
          }}
          aria-label={`Buy ${offer.title} for ${formatShopPrice(offer.price)}`}
        >
          <span className='sn-bundle__buy-price'>{formatShopPrice(offer.price)}</span>
          <span className='sn-bundle__buy-sub'>{buySubLabel}</span>
        </m.button>
      </div>

      {/* Timer pill — sits on bottom border */}
      {Boolean(offer.expiresAt) && (
        <div className='sn-bundle__timer'>
          <CountdownTimer expiresAt={offer.expiresAt} prefix='Ends in' />
        </div>
      )}
    </m.article>
  )
}

export const BundleCard = memo(BundleCardComponent)
