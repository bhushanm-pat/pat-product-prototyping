/**
 * CardPackReveal Component
 *
 * Overlay for revealing cards from purchased card packs.
 * Shows pack image, user taps to flip cards one by one.
 */

import { getCardPackImagePath } from '@/app/data/shopNewData'
import type { CardPackConfig } from '@/app/types/shopNew'
import { m, AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { RARITY_COLOR_TOKENS, generateCardPackRevealCards } from './cardPackRevealModel'
import './CardPackReveal.css'

export interface CardPackRevealProps {
  packs: CardPackConfig[]
  onClose: () => void
  closeLabel?: string
}

/**
 * Renders the Card Pack Reveal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardPackReveal({ packs, onClose, closeLabel = 'Continue' }: CardPackRevealProps) {
  const allCards = useMemo(() => generateCardPackRevealCards(packs), [packs])

  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(() => new Set())
  const allRevealed = revealedIndices.size === allCards.length
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()

  // Escape key to close when all revealed
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && allRevealed) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [allRevealed, onClose])

  const handleFlip = useCallback((index: number) => {
    setRevealedIndices((prev) => new Set(prev).add(index))
  }, [])

  const handleRevealAll = useCallback(() => {
    // Stagger reveal remaining cards 80ms apart
    clearTimeouts()
    const unrevealed = allCards.map((_, i) => i).filter((i) => !revealedIndices.has(i))
    unrevealed.forEach((idx, i) => {
      scheduleTimeout(() => {
        setRevealedIndices((prev) => new Set(prev).add(idx))
      }, i * 80)
    })
  }, [allCards, revealedIndices, clearTimeouts, scheduleTimeout])

  return (
    <div
      data-testid='card-pack-reveal-dialog'
      className='sn-reveal-overlay'
      role='dialog'
      aria-modal='true'
      aria-label='Card Pack Reveal'
    >
      <div className='sn-reveal-container'>
        <h3 className='sn-reveal__title'>{allRevealed ? 'Your Cards' : 'Tap to Reveal'}</h3>

        {/* Pack images */}
        {!allRevealed && (
          <div className='sn-reveal__packs'>
            {packs.map((pack) => (
              <img
                key={pack.rarity}
                className='sn-reveal__pack-img'
                src={getCardPackImagePath(pack.rarity as 'rare' | 'epic' | 'legendary')}
                alt={`${pack.rarity} card pack`}
                draggable={false}
              />
            ))}
          </div>
        )}

        {/* Cards grid */}
        <div className='sn-reveal__cards'>
          {allCards.map((card, i) => {
            const isRevealed = revealedIndices.has(i)
            return (
              <m.button
                data-testid='card-pack-reveal-card'
                key={card.id}
                className='sn-reveal__card'
                onClick={() => {
                  if (!isRevealed) handleFlip(i)
                }}
                animate={{ rotateY: isRevealed ? 0 : 180 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                disabled={isRevealed}
                style={{
                  borderColor: isRevealed ? RARITY_COLOR_TOKENS[card.rarity] : 'var(--color-base-30)',
                }}
              >
                <AnimatePresence mode='wait'>
                  {isRevealed ? (
                    <m.div
                      key='front'
                      className='sn-reveal__card-front'
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.15 }}
                    >
                      <span className='sn-reveal__card-rarity' style={{ color: RARITY_COLOR_TOKENS[card.rarity] }}>
                        {card.rarity.toUpperCase()}
                      </span>
                      <span className='sn-reveal__card-name'>{card.name}</span>
                    </m.div>
                  ) : (
                    <m.div key='back' className='sn-reveal__card-back' exit={{ opacity: 0 }}>
                      ?
                    </m.div>
                  )}
                </AnimatePresence>
              </m.button>
            )
          })}
        </div>

        {/* Reveal All button (shown after first flip, before all revealed) */}
        {revealedIndices.size > 0 && !allRevealed && allCards.length > 3 && (
          <m.button
            data-testid='card-pack-reveal-reveal-all'
            className='sn-reveal__reveal-all'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRevealAll}
          >
            Reveal All
          </m.button>
        )}

        {allRevealed && (
          <m.button
            data-testid='card-pack-reveal-close'
            className='sn-reveal__close'
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
          >
            {closeLabel}
          </m.button>
        )}
      </div>
    </div>
  )
}
