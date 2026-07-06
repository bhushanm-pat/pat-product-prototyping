/**
 * Card Reveal
 *
 * Card reveal animation sub-components: flip card, name ribbon, badges,
 * shimmer, rarity burst, screen flash, and collect button.
 */

import { m } from 'motion/react'
import { useMemo, useState, type CSSProperties } from 'react'
import {
  cardPackBackImage,
  crystalShatterDustImage,
  crystalShatterPrismaticRingImage,
  crystalShatterSparkleImage,
} from './cardImages'
import {
  FLOAT_DURATION,
  FLOAT_KEYFRAMES,
  STARBURST_CLIP,
  createRarityBurstParticles,
  getFlipCardInteractionState,
  getFlipCardSlotMotion,
  getFloatDelay,
  splitCardRibbonName,
} from './cardRevealModel'
import type { CardData, CardRarity, FanPosition } from './cardPackTypes'
import { RARITY_COLORS } from './cardPackTypes'

const REVEAL_BASE_SHADOW = 'color-mix(in oklch, var(--color-base-0) 55%, transparent)'
const REVEAL_FRAME_SHADOW = 'color-mix(in oklch, var(--color-base-0) 40%, transparent)'
const LEGENDARY_PINK_GLOW = 'color-mix(in oklch, var(--color-pink-bright) 50%, transparent)'
const LEGENDARY_GOLD_GLOW = 'color-mix(in oklch, var(--color-gold) 60%, transparent)'
const LEGENDARY_INFO_GLOW = 'color-mix(in oklch, var(--color-info) 45%, transparent)'
const LEGENDARY_FRAME_PINK = 'color-mix(in oklch, var(--color-pink-bright) 45%, transparent)'
const LEGENDARY_FRAME_GOLD = 'color-mix(in oklch, var(--color-gold) 45%, transparent)'

const LEGENDARY_STAR_FILTER_KEYFRAMES = [
  `drop-shadow(0 3px 4px ${REVEAL_BASE_SHADOW}) drop-shadow(0 0 8px ${LEGENDARY_PINK_GLOW})`,
  `drop-shadow(0 3px 4px ${REVEAL_BASE_SHADOW}) drop-shadow(0 0 10px ${LEGENDARY_GOLD_GLOW})`,
  `drop-shadow(0 3px 4px ${REVEAL_BASE_SHADOW}) drop-shadow(0 0 8px ${LEGENDARY_PINK_GLOW})`,
] satisfies string[]

const LEGENDARY_FRAME_SHADOW_KEYFRAMES = [
  `0 4px 16px ${REVEAL_FRAME_SHADOW}, 0 0 22px 10px ${LEGENDARY_FRAME_PINK}, inset 0 0 0 2px ${LEGENDARY_PINK_GLOW}`,
  `0 4px 20px ${REVEAL_FRAME_SHADOW}, 0 0 22px 10px ${LEGENDARY_INFO_GLOW}, inset 0 0 0 2px ${LEGENDARY_INFO_GLOW}`,
  `0 4px 20px ${REVEAL_FRAME_SHADOW}, 0 0 22px 10px ${LEGENDARY_FRAME_GOLD}, inset 0 0 0 2px ${LEGENDARY_GOLD_GLOW}`,
  `0 4px 16px ${REVEAL_FRAME_SHADOW}, 0 0 22px 10px ${LEGENDARY_FRAME_PINK}, inset 0 0 0 2px ${LEGENDARY_PINK_GLOW}`,
] satisfies string[]

/* ═══════════════════════════════════════════════════
   CARD NAME RIBBON
   ═══════════════════════════════════════════════════ */

function CardNameRibbon({ name, rarity, baseColor }: { name: string; rarity: CardRarity; baseColor?: string }) {
  const { line1, line2, multiLine } = splitCardRibbonName(name)
  const ribbonClass = [
    'pf-card-pack__card-ribbon',
    multiLine ? 'pf-card-pack__card-ribbon--multiline' : '',
    baseColor ? '' : `pf-card-pack__card-ribbon--rarity-${String(rarity)}`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={ribbonClass}
      style={baseColor ? ({ '--set-base-color': baseColor } as CSSProperties) : undefined}
      role='img'
      aria-label={name}
    >
      <span className='pf-card-pack__card-ribbon-text'>{line1}</span>
      {line2.length > 0 && <span className='pf-card-pack__card-ribbon-text'>{line2}</span>}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   NEW BADGE
   ═══════════════════════════════════════════════════ */

function NewBadge() {
  return (
    <m.div
      className='pf-card-pack__new-badge'
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0, 1.3, 1], opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
    >
      <div className='pf-card-pack__new-badge-star' style={{ clipPath: STARBURST_CLIP }}>
        <span className='pf-card-pack__new-badge-text'>NEW</span>
      </div>
    </m.div>
  )
}

/* ═══════════════════════════════════════════════════
   CARD LAND SHIMMER
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Card Land Shimmer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardLandShimmer({ position, delay }: { position: FanPosition; delay: number }) {
  return (
    <m.div
      className='pf-card-pack__land-shimmer'
      style={{ '--shimmer-x': `${String(position.x)}px`, '--shimmer-y': `${String(position.y)}px` } as CSSProperties}
      initial={{ opacity: 0, scale: 0.2 }}
      animate={{ opacity: [0, 0.55, 0], scale: [0.2, 1.1, 1.5] }}
      transition={{ duration: 0.55, delay, times: [0, 0.3, 1] as const, ease: 'easeOut' }}
    />
  )
}

/* ═══════════════════════════════════════════════════
   IDLE FLOAT
   ═══════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════
   FLIP CARD
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Flip Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FlipCard({
  card,
  position,
  flipped,
  holding = false,
  fanDelay,
  collected,
  collectIndex,
  idle = false,
  bobPhase = 0,
  selected = false,
  anySelected = false,
  onSelect,
  baseColor,
}: {
  card: CardData
  position: FanPosition
  flipped: boolean
  /** 5★ anticipation hold: face-down golden rim glow before the flip. */
  holding?: boolean
  fanDelay: number
  collected: boolean
  collectIndex: number
  idle?: boolean
  bobPhase?: number
  selected?: boolean
  anySelected?: boolean
  onSelect?: () => void
  baseColor?: string
}) {
  const rarityClass = `pf-card-pack__card--rarity-${String(card.rarity)}`

  const [fanInDone, setFanInDone] = useState(false)

  const floatActive = idle && !collected
  const floatDelay = getFloatDelay(bobPhase)
  const { canTap, cursor, pointerEvents, zIndex } = getFlipCardInteractionState({
    idle,
    flipped,
    collected,
    hasOnSelect: onSelect != null,
    selected,
    anySelected,
  })
  const { animate: slotAnimate, transition: slotTransition } = getFlipCardSlotMotion({
    collected,
    selected,
    anySelected,
    fanInDone,
    position,
    collectIndex,
    fanDelay,
  })

  return (
    <m.div
      data-testid='card-reveal-overlay'
      className={`pf-card-pack__card-slot ${rarityClass}${holding ? ' pf-card-pack__card-slot--holding' : ''}`}
      style={{
        zIndex,
        cursor,
        pointerEvents,
      }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
      animate={slotAnimate}
      transition={slotTransition}
      onClick={canTap ? onSelect : undefined}
      onAnimationComplete={() => {
        if (!fanInDone && !collected) setFanInDone(true)
      }}
    >
      <m.div
        className='pf-card-pack__card-perspective'
        animate={floatActive ? { y: FLOAT_KEYFRAMES.yKeys, rotate: FLOAT_KEYFRAMES.rotKeys } : {}}
        transition={
          floatActive ? { duration: FLOAT_DURATION, repeat: Infinity, ease: 'linear', delay: floatDelay } : undefined
        }
      >
        <m.div
          className='pf-card-pack__card-flipper'
          initial={{ rotateY: 0 }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as const }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* ── BACK FACE ── */}
          <div className='pf-card-pack__card-face pf-card-pack__card-back'>
            <div className='pf-card-pack__card-frame'>
              <img src={cardPackBackImage} alt='' aria-hidden='true' className='pf-card-pack__card-img' />
            </div>
          </div>

          {/* ── FRONT FACE ── */}
          <div className='pf-card-pack__card-face pf-card-pack__card-front'>
            <m.div
              className={`pf-card-pack__card-stars pf-card-pack__card-stars--rarity-${String(card.rarity)}`}
              {...(card.rarity === 5
                ? {
                    animate: {
                      filter: LEGENDARY_STAR_FILTER_KEYFRAMES,
                    },
                    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                  }
                : {})}
            >
              {Array.from({ length: card.rarity }, (_, i) => {
                const mid = (card.rarity - 1) / 2
                const arcY = Math.abs(i - mid) * 2
                return (
                  <img
                    key={i}
                    className='pf-card-pack__card-star'
                    src='/assets/images/icons/star-premium.webp'
                    alt=''
                    aria-hidden='true'
                    style={{ transform: `translateY(${String(arcY)}px)` }}
                  />
                )
              })}
            </m.div>

            <m.div
              className={`pf-card-pack__card-frame pf-card-pack__card-frame--rarity-${String(card.rarity)}`}
              {...(card.rarity === 5
                ? {
                    animate: {
                      boxShadow: LEGENDARY_FRAME_SHADOW_KEYFRAMES,
                    },
                    transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
                  }
                : {})}
            >
              <div className='pf-card-pack__card-img-area'>
                <img src={card.frontImage} alt={card.name} className='pf-card-pack__card-img' />
              </div>
            </m.div>

            <CardNameRibbon name={card.name} rarity={card.rarity} baseColor={baseColor} />
            {card.isNew && <NewBadge />}
          </div>
        </m.div>
      </m.div>
    </m.div>
  )
}

/* ═══════════════════════════════════════════════════
   RARITY BURST
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Rarity Burst mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RarityBurst({ rarity, position }: { rarity: CardRarity; position: FanPosition }) {
  const burstScale = 0.5 + rarity * 0.45
  const color = RARITY_COLORS[rarity]
  const particles = useMemo(() => createRarityBurstParticles(rarity), [rarity])

  return (
    <div
      className='pf-card-pack__rarity-burst-wrap'
      style={{ '--burst-x': `${String(position.x)}px`, '--burst-y': `${String(position.y)}px` } as CSSProperties}
    >
      <m.div
        className='pf-card-pack__rarity-glow'
        style={{ '--burst-color': color.glow } as CSSProperties}
        initial={{ scale: 0.3, opacity: 0.8 }}
        animate={{ scale: [0.3, burstScale * 1.5, burstScale * 2], opacity: [0.8, 0.3, 0] }}
        transition={{ duration: 0.55, times: [0, 0.4, 1] as const, ease: 'easeOut' }}
      />

      <m.img
        src={crystalShatterSparkleImage}
        alt=''
        aria-hidden='true'
        className='pf-card-pack__rarity-flash'
        initial={{ scale: 0, opacity: 0.9 }}
        animate={{ scale: [0, burstScale, burstScale * 1.3], opacity: [0.9, 0.4, 0] }}
        transition={{ duration: 0.35, times: [0, 0.35, 1] as const, ease: 'easeOut' }}
      />

      {rarity >= 3 && (
        <m.img
          src={crystalShatterPrismaticRingImage}
          alt=''
          aria-hidden='true'
          className='pf-card-pack__rarity-ring'
          initial={{ scale: 0.05, opacity: 0.7 }}
          animate={{ scale: burstScale * 1.2, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      )}

      {particles.map((p) => (
        <m.img
          key={p.id}
          src={crystalShatterDustImage}
          alt=''
          aria-hidden='true'
          className='pf-card-pack__rarity-spark'
          style={{ '--spark-size': `${String(p.size)}px` } as CSSProperties}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: Math.cos(p.angle) * p.dist,
            y: Math.sin(p.angle) * p.dist,
            opacity: 0,
            scale: 0.2,
          }}
          transition={{ duration: 0.45, delay: 0.04, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   SCREEN FLASH
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Screen Flash mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ScreenFlash({ rarity }: { rarity: CardRarity }) {
  if (rarity < 4) return null
  return (
    <m.div
      className={`pf-card-pack__screen-flash pf-card-pack__screen-flash--rarity-${String(rarity)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, rarity === 5 ? 0.4 : 0.22, 0] }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    />
  )
}

/* ═══════════════════════════════════════════════════
   COLLECT
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Collect Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CollectButton({ onCollect }: { onCollect: () => void }) {
  return (
    <m.button
      data-testid='card-reveal-collect'
      type='button'
      className='pf-card-pack__collect-btn'
      initial={{ opacity: 0, scale: 0.7, y: 15 }}
      animate={{ opacity: 1, scale: [0.7, 1.06, 1], y: 0 }}
      exit={{ opacity: 0, scale: 0.5, y: -10, transition: { duration: 0.25, ease: 'easeIn' } }}
      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] as const }}
      onClick={onCollect}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
    >
      COLLECT ALL
    </m.button>
  )
}

/**
 * Renders the Collect Burst mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CollectBurst() {
  return (
    <m.div
      className='pf-card-pack__collect-burst'
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{ opacity: [0, 0.6, 0], scale: [0.3, 2, 2.8] }}
      transition={{ duration: 0.5, times: [0, 0.2, 1] as const, ease: 'easeOut' }}
    />
  )
}
