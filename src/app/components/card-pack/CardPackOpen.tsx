/**
 * CardPackOpen Animation
 *
 * Full card pack opening sequence: land, strain, rip, fan out, flip, collect.
 * Migrated from animations project.
 */

import { AnimatePresence, m } from 'motion/react'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'

import {
  ArrivalDust,
  CardLandShimmer,
  CollectBurst,
  CollectButton,
  EdgeSparks,
  FlipCard,
  GoldenConfetti,
  LightSpill,
  PackBody,
  PackTearOpen,
  RarityBurst,
  ScreenFlash,
  SeamCracks,
  SeamLight,
  TearLineFlash,
} from './CardPackParts'

import { CARD_PACK_OPEN_IMAGES, resolvePackImage, useImagePreloader } from './cardPackAssets'
import {
  COLLECT_DISMISS_MS,
  DEFAULT_CARD_COUNT,
  DEFAULT_FAN_POSITION,
  createConfetti,
  getFanPositions,
  useBurstedCards,
  useCollectPromptVisible,
  useFlipStates,
  useHighRarityFlash,
  useIdleAfterFlip,
  usePackPhase,
  useShowConfetti,
} from './cardPackAnimationHooks'
import { drawCards, getCardSet, type DrawConfig } from './cardSets'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { getPackDefinition } from '@/app/stores/cards/useCardPackStore'
import type { PackType } from '@/shared/gamification/cardCollections'

import './CardPackOpen.css'

/* ─── Pack types ─── */

export type { PackType } from '@/shared/gamification/cardCollections'

/* ─── Main animation ─── */

function CardPackAnimation({
  cardCount,
  packImage,
  packType,
  onCollect,
}: {
  cardCount: number
  packImage: string
  packType?: PackType
  onCollect?: () => void
}) {
  const cards = useMemo(() => {
    if (!packType) return drawCards(cardCount)
    const def = getPackDefinition(packType)
    const cfg: DrawConfig = {
      probabilities: def.probabilities,
      guaranteedMinStar: def.guaranteedMinStar,
      guaranteedNewCards: def.guaranteedNewCards,
    }
    return drawCards(cardCount, cfg)
  }, [cardCount, packType])
  const positions = useMemo(() => getFanPositions(cardCount), [cardCount])

  const phase = usePackPhase()
  const confetti = useMemo(() => createConfetti(), [])
  const cardRarities = useMemo(() => cards.map((c) => c.rarity), [cards])
  const { flipped, holding } = useFlipStates(phase, cardRarities)

  const showAnticipation = phase === 'anticipation'
  const showBurst = phase === 'burst'
  const showCards = phase === 'fan' || phase === 'flip' || phase === 'idle'

  const burstedCards = useBurstedCards(flipped, cards.length)
  const isIdle = useIdleAfterFlip(phase, cardRarities)

  const [focusedCard, setFocusedCard] = useState<number | null>(null)
  const handleCardSelect = useCallback((index: number) => {
    setFocusedCard((prev) => (prev === index ? null : index))
  }, [])
  const handleDismiss = useCallback(() => {
    setFocusedCard(null)
  }, [])

  const [collected, setCollected] = useState(false)
  const showCollect = useCollectPromptVisible(isIdle)
  const { clearTimeouts: clearCollectTimer, scheduleTimeout: scheduleCollectTimer } = useTimeoutRegistry()

  const handleCollect = () => {
    setFocusedCard(null)
    setCollected(true)
  }

  // Fire onCollect callback after collect animation completes
  useEffect(() => {
    clearCollectTimer()
    if (!collected || !onCollect) return
    scheduleCollectTimer(onCollect, COLLECT_DISMISS_MS)
    return clearCollectTimer
  }, [collected, onCollect, clearCollectTimer, scheduleCollectTimer])

  const activeFlash = useHighRarityFlash(cards, flipped, burstedCards)
  const showConfetti = useShowConfetti(phase)

  return (
    <m.div
      className='pf-card-pack__stage'
      animate={showBurst ? { x: [0, -2, 2, -1, 1, 0], y: [0, 1, -1, 0] } : { x: 0, y: 0 }}
      transition={showBurst ? { duration: 0.2, ease: 'linear' } : { duration: 0 }}
    >
      <ArrivalDust />
      <PackBody phase={phase} packImage={packImage} />
      <SeamLight phase={phase} />

      {showAnticipation && (
        <>
          <EdgeSparks />
          <SeamCracks />
        </>
      )}

      {showBurst && (
        <>
          <PackTearOpen packImage={packImage} />
          <TearLineFlash />
          <LightSpill />
        </>
      )}

      {showCards && (
        <div className='pf-card-pack__cards-container'>
          {cards.map((card, i) => (
            <FlipCard
              key={`${String(card.id)}-${String(i)}`}
              card={card}
              position={positions[i] ?? DEFAULT_FAN_POSITION}
              flipped={flipped[i] ?? false}
              holding={holding[i] ?? false}
              fanDelay={i * 0.12}
              collected={collected}
              collectIndex={i}
              idle={isIdle}
              bobPhase={(i / cards.length) * Math.PI * 1.2}
              selected={focusedCard === i}
              anySelected={focusedCard !== null}
              onSelect={() => {
                handleCardSelect(i)
              }}
              baseColor={card.setId ? getCardSet(card.setId)?.baseColor : undefined}
            />
          ))}

          {cards.map((_, i) => (
            <CardLandShimmer
              key={`shimmer-${String(i)}`}
              position={positions[i] ?? DEFAULT_FAN_POSITION}
              delay={i * 0.12}
            />
          ))}

          {cards.map((card, i) =>
            burstedCards[i] ? (
              <RarityBurst
                key={`burst-${String(i)}`}
                rarity={card.rarity}
                position={positions[i] ?? DEFAULT_FAN_POSITION}
              />
            ) : null,
          )}
        </div>
      )}

      {showConfetti && <GoldenConfetti confetti={confetti} />}

      <AnimatePresence>
        {focusedCard !== null && (
          <m.div
            data-testid='card-pack-open-dismiss'
            key='inspect-overlay'
            className='pf-card-pack__inspect-overlay'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleDismiss}
          />
        )}
      </AnimatePresence>

      {activeFlash != null && <ScreenFlash rarity={activeFlash as 4 | 5} />}

      {collected && <CollectBurst />}
      <AnimatePresence>{showCollect && !collected && <CollectButton onCollect={handleCollect} />}</AnimatePresence>
    </m.div>
  )
}

export interface CardPackOpenProps {
  /** Number of cards to draw (default: 5) */
  cardCount?: number
  /** Which pack visual to use. Omit for random. */
  packType?: PackType
  /** Called after all cards are collected and the animation finishes */
  onCollect?: () => void
  /** Fill available height (for dialog/overlay use) */
  fullscreen?: boolean
}

function CardPackOpenComponent({
  cardCount = DEFAULT_CARD_COUNT,
  packType,
  onCollect,
  fullscreen = false,
}: CardPackOpenProps) {
  const ready = useImagePreloader(CARD_PACK_OPEN_IMAGES)
  const packImage = useMemo(() => resolvePackImage(packType), [packType])

  return (
    <div className={`pf-card-pack${fullscreen ? ' pf-card-pack--fullscreen' : ''}`} data-animation-id='card-pack-open'>
      {ready && (
        <CardPackAnimation cardCount={cardCount} packImage={packImage} packType={packType} onCollect={onCollect} />
      )}
    </div>
  )
}

export const CardPackOpen = memo(CardPackOpenComponent)
