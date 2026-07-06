import type { RefObject } from 'react'
import { AnimatePresence, m as MotionEl } from 'motion/react'
import { Button } from '@/app/components/ui'
import type { PackType } from '@/app/stores/cards/useCardPackStore'
import {
  formatStarPromoRemaining,
  getStarPackCtaText,
  getStarRecycleButtonText,
  getStarRecycleSummaryText,
} from './StarExchange.model'
import type { FlyingStar } from './useStarRecycleAnimation.model'

const STAR_ICON = '/assets/images/icons/star.webp'
const STAR_ICON_LG = '/assets/images/icons/star-premium.webp'
const HERO_SPRING = { type: 'spring' as const, stiffness: 300, damping: 24 }
const RECYCLE_SPRING = { type: 'spring' as const, stiffness: 400, damping: 22 }

type StarRarity = 1 | 2 | 3 | 4 | 5

const STAR_RARITIES: readonly StarRarity[] = [1, 2, 3, 4, 5]
const RARITY_LABELS: Record<StarRarity, string> = {
  1: 'Common',
  2: 'Uncommon',
  3: 'Rare',
  4: 'Epic',
  5: 'Legendary',
}

interface StarNumberPop {
  id: number
  value: number
}

interface FlyingStarsLayerProps {
  flyingStars: readonly FlyingStar[]
}

/**
 * Renders the recycle animation's flying star particle layer.
 *
 * @param props - Particle state for the active recycle burst.
 * @param props.flyingStars - Animated star particles with source, target, delay, and size data.
 * @returns The animated overlay particles rendered inside the Star Exchange dialog.
 */
export function FlyingStarsLayer({ flyingStars }: FlyingStarsLayerProps) {
  return (
    <AnimatePresence>
      {flyingStars.map((star) => (
        <MotionEl.div
          key={star.id}
          className='pf-star-exchange__flying-star'
          initial={{
            x: star.startX - star.size / 2,
            y: star.startY - star.size / 2,
            opacity: 0,
            scale: 0.3,
          }}
          animate={{
            x: star.endX - star.size / 2,
            y: star.endY - star.size / 2,
            opacity: [0, 1, 1, 0.8],
            scale: [0.3, 1.2, 1, 0.5],
          }}
          exit={{ opacity: 0, scale: 0 }}
          transition={{
            duration: 0.7,
            delay: star.delay,
            ease: [0.2, 0.8, 0.3, 1],
          }}
          style={{ width: star.size, height: star.size }}
        >
          <img src={STAR_ICON} alt='' draggable={false} />
        </MotionEl.div>
      ))}
    </AnimatePresence>
  )
}

interface StarExchangeHeroProps {
  displayBalance: number
  numberPops: readonly StarNumberPop[]
  starTargetRef: RefObject<HTMLDivElement | null>
  onToggleInfo: () => void
}

/**
 * Renders the Star Exchange hero balance, star target, and info toggle.
 *
 * @param props - Hero values, animation refs, and event handlers.
 * @param props.displayBalance - Current balance value shown in the hero counter.
 * @param props.numberPops - Transient balance increment labels shown during recycle animation.
 * @param props.starTargetRef - Ref used as the flying-star animation target.
 * @param props.onToggleInfo - Callback invoked when the info affordance is pressed.
 * @returns The animated Star Exchange hero header.
 */
export function StarExchangeHero({ displayBalance, numberPops, starTargetRef, onToggleInfo }: StarExchangeHeroProps) {
  return (
    <div className='pf-star-exchange__hero'>
      <div className='pf-star-exchange__hero-bg' />
      <div className='pf-star-exchange__hero-particles' />
      <div className='pf-star-exchange__hero-content'>
        <MotionEl.div
          ref={starTargetRef}
          className='pf-star-exchange__star-glow'
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, ...HERO_SPRING }}
        >
          <MotionEl.img
            src={STAR_ICON_LG}
            alt=''
            className='pf-star-exchange__star-icon'
            draggable={false}
            animate={{ rotate: [0, 4, -4, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </MotionEl.div>

        <MotionEl.div
          className='pf-star-exchange__balance-block'
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, ...HERO_SPRING }}
        >
          <span className='pf-star-exchange__balance-wrap'>
            <span className='pf-star-exchange__balance'>{displayBalance.toLocaleString()}</span>

            <AnimatePresence>
              {numberPops.map((pop) => (
                <MotionEl.span
                  key={pop.id}
                  className='pf-star-exchange__number-pop'
                  initial={{ y: 0, opacity: 0, scale: 0.5 }}
                  animate={{
                    y: -30,
                    opacity: [0, 1, 1, 0],
                    scale: [0.5, 1.1, 1, 0.8],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                >
                  +{pop.value}
                </MotionEl.span>
              ))}
            </AnimatePresence>
          </span>
          <span className='pf-star-exchange__balance-label'>Stars</span>
        </MotionEl.div>
      </div>

      <button
        data-testid='star-exchange-show-info'
        type='button'
        className='pf-star-exchange__info-toggle'
        onClick={onToggleInfo}
        aria-label='How Stars work'
      >
        ℹ
      </button>
    </div>
  )
}

interface StarExchangeLiveEvent {
  endsAt: string
  name: string
}

interface QuickRecycleCardProps {
  displayCards: number
  displaySets: number
  displayStars: number
  hasRecycled: boolean
  isRecycling: boolean
  liveDoubleStars: StarExchangeLiveEvent | null
  nowMs: number
  recycleValueRef: RefObject<HTMLSpanElement | null>
  onRecycleAll: () => void
}

/**
 * Renders the quick recycle card and its live promo chip.
 *
 * @param props - Recycle display values, promo metadata, refs, and callback.
 * @param props.displayCards - Number of duplicate cards represented in the recycle summary.
 * @param props.displaySets - Number of album sets represented in the recycle summary.
 * @param props.displayStars - Star value currently shown on the recycle card.
 * @param props.hasRecycled - Whether the current recycle interaction has completed.
 * @param props.isRecycling - Whether the recycle animation is currently running.
 * @param props.liveDoubleStars - Active Double Stars promo shown beside the card title, when present.
 * @param props.nowMs - Current time used to render the promo countdown.
 * @param props.recycleValueRef - Ref used as the flying-star animation source.
 * @param props.onRecycleAll - Callback invoked by the recycle CTA.
 * @returns The animated quick recycle presentation card.
 */
export function QuickRecycleCard({
  displayCards,
  displaySets,
  displayStars,
  hasRecycled,
  isRecycling,
  liveDoubleStars,
  nowMs,
  recycleValueRef,
  onRecycleAll,
}: QuickRecycleCardProps) {
  return (
    <MotionEl.div
      className={`pf-star-exchange__recycle-card${hasRecycled ? ' pf-star-exchange__recycle-card--done' : ''}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: hasRecycled ? 0.35 : 1, y: 0 }}
      transition={hasRecycled ? { duration: 0.6 } : { delay: 0.2, ...RECYCLE_SPRING }}
    >
      <div className='pf-star-exchange__recycle-header'>
        <span className='pf-star-exchange__recycle-title'>
          {hasRecycled ? 'Recycled!' : 'Quick Recycle'}
          {liveDoubleStars && !hasRecycled && (
            <span className='pf-star-exchange__event-chip' data-testid='star-exchange-event-chip'>
              {liveDoubleStars.name} · ends in {formatStarPromoRemaining(Date.parse(liveDoubleStars.endsAt), nowMs)}
            </span>
          )}
        </span>
        <span ref={recycleValueRef} className='pf-star-exchange__recycle-value'>
          <img src={STAR_ICON} alt='' draggable={false} />
          {displayStars}
        </span>
      </div>
      <div className='pf-star-exchange__recycle-summary'>
        {getStarRecycleSummaryText({ displayCards, displaySets, hasRecycled })}
      </div>
      <button
        data-testid='star-exchange-recycle-all'
        type='button'
        className={`pf-star-exchange__recycle-cta${hasRecycled || isRecycling ? ' pf-star-exchange__recycle-cta--disabled' : ''}`}
        disabled={hasRecycled || isRecycling}
        onClick={onRecycleAll}
      >
        {getStarRecycleButtonText({ displayStars, hasRecycled, isRecycling })}
      </button>
    </MotionEl.div>
  )
}

interface StarExchangePackItem {
  cardCount: number
  canAfford: boolean
  displayName: string
  image: string
  packType: PackType
  price: number
}

interface PackShopProps {
  packs: readonly StarExchangePackItem[]
  onPurchase: (packType: PackType) => void
}

/**
 * Renders the star-priced card pack shop grid.
 *
 * @param props - Pack presentation data and purchase callback.
 * @param props.packs - Star-purchasable packs with image, label, price, and affordability state.
 * @param props.onPurchase - Callback invoked with the selected pack type.
 * @returns The Card Packs section and animated pack cards.
 */
export function PackShop({ packs, onPurchase }: PackShopProps) {
  return (
    <>
      <div className='pf-star-exchange__section-title'>Card Packs</div>

      <div className='pf-star-exchange__packs'>
        {packs.map((pack, i) => (
          <MotionEl.div
            key={pack.packType}
            className='pf-star-exchange__pack-card'
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08, ...RECYCLE_SPRING }}
          >
            <img src={pack.image} alt={pack.displayName} className='pf-star-exchange__pack-img' draggable={false} />
            <div className='pf-star-exchange__pack-name'>{pack.displayName}</div>
            <div className='pf-star-exchange__pack-cards'>{pack.cardCount} cards</div>
            <div
              className={`pf-star-exchange__pack-price${pack.canAfford ? '' : ' pf-star-exchange__pack-price--insufficient'}`}
            >
              <img src={STAR_ICON} alt='' draggable={false} />
              {pack.price}
            </div>
            <Button
              data-testid='star-exchange-purchase'
              variant='action'
              size='sm'
              fullWidth
              textWrap
              disabled={!pack.canAfford}
              onClick={() => {
                onPurchase(pack.packType)
              }}
            >
              {getStarPackCtaText(pack.canAfford)}
            </Button>
          </MotionEl.div>
        ))}
      </div>
    </>
  )
}

interface EmptyStarExchangeMessageProps {
  copy?: string
}

/**
 * Renders the empty Star Exchange guidance message.
 *
 * @param props - Empty-state presentation props.
 * @param props.copy - Guidance copy shown in the empty message.
 * @returns The empty-state copy shown when no Stars or recyclable cards are available.
 */
export function EmptyStarExchangeMessage({
  copy = 'Collect duplicate cards, then recycle them here for Stars!',
}: EmptyStarExchangeMessageProps) {
  return <div className='pf-star-exchange__empty'>{copy}</div>
}

interface StarExchangeInfoPanelProps {
  show: boolean
  starMultiplier: number
  starValues: Record<StarRarity, number>
}

/**
 * Renders the collapsible Star Exchange explanation and rarity rates.
 *
 * @param props - Visibility state, multiplier, and base rarity values.
 * @param props.show - Whether the info panel is expanded.
 * @param props.starMultiplier - Active live promo multiplier applied to each rarity value.
 * @param props.starValues - Base star values by card rarity.
 * @returns The animated explanatory panel, or nothing while collapsed.
 */
export function StarExchangeInfoPanel({ show, starMultiplier, starValues }: StarExchangeInfoPanelProps) {
  return (
    <AnimatePresence>
      {show && (
        <MotionEl.div
          className='pf-star-exchange__info'
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        >
          <div className='pf-star-exchange__info-inner'>
            <div className='pf-star-exchange__info-title'>How Stars Work</div>

            <div className='pf-star-exchange__info-section'>
              <div className='pf-star-exchange__info-heading'>Earning Stars</div>
              <p className='pf-star-exchange__info-text'>
                Recycle duplicate cards to earn Stars. Each card&apos;s value depends on its rarity:
              </p>
              <div className='pf-star-exchange__info-rates'>
                {STAR_RARITIES.map((rarity) => (
                  <div key={rarity} className='pf-star-exchange__info-rate'>
                    <span className='pf-star-exchange__info-rarity'>
                      {'★'.repeat(rarity)} {RARITY_LABELS[rarity]}
                    </span>
                    <span className='pf-star-exchange__info-value'>
                      <img src={STAR_ICON} alt='' draggable={false} />
                      {starValues[rarity] * starMultiplier}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className='pf-star-exchange__info-section'>
              <div className='pf-star-exchange__info-heading'>Spending Stars</div>
              <p className='pf-star-exchange__info-text'>
                Exchange Stars for card packs above. Higher-tier packs contain rarer cards with better odds.
              </p>
            </div>

            <div className='pf-star-exchange__info-section'>
              <div className='pf-star-exchange__info-heading'>Season End</div>
              <p className='pf-star-exchange__info-text'>
                When a season ends, all remaining duplicate cards are automatically converted to Stars. Spend them
                before the next season begins!
              </p>
            </div>
          </div>
        </MotionEl.div>
      )}
    </AnimatePresence>
  )
}
