/**
 * PurchaseSuccess Component
 *
 * Success overlay shown after payment confirmation.
 * Checkmark draw -> gold particle burst -> itemized receipt.
 *
 * Lucky Drop strike state: when a purchase strikes a Lucky Drop, the receipt
 * itemizes the bonus from first paint (trust stays exact) and a pre-reserved
 * badge slot fills at the GC count-up completion beat — the continue button
 * never moves, and a no-strike render is byte-identical to baseline.
 */

import { useCountUp } from '@/app/hooks/useCountUp'
import type { LuckyDrop } from '@/app/stores/offers/useLuckyDropStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'

import { PurchaseSuccessParts } from './PurchaseSuccess.parts'
import {
  COUNT_UP_DELAY_MS,
  COUNT_UP_DURATION_MS,
  PURCHASE_SUCCESS_PARTICLES,
  STRIKE_BEAT_MS,
  createLuckyDropStrikeParticles,
  isHeroLuckyDrop,
} from './purchaseSuccessModel'
import './PurchaseSuccess.css'

export interface PurchaseSuccessProps {
  gcAmount: number
  scAmount: number
  /** Free SC Spins included with the purchase (0/undefined renders baseline). */
  freeSpinsAmount?: number
  onComplete: () => void
  continueLabel?: string
  /** Lucky Drop strike for this purchase; null/undefined renders baseline. */
  luckyDrop?: LuckyDrop | null
}

/**
 * Renders the Purchase Success mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PurchaseSuccess({
  gcAmount,
  scAmount,
  freeSpinsAmount = 0,
  onComplete,
  continueLabel = 'Continue',
  luckyDrop = null,
}: PurchaseSuccessProps) {
  const prefersReducedMotion = useReducedMotion()
  const [showParticles, setShowParticles] = useState(!prefersReducedMotion)
  const { value: countValue, start: startCount, setNow: setCountNow } = useCountUp(prefersReducedMotion ? gcAmount : 0)

  // Lucky Drop strike state: badge fills its reserved slot at the beat.
  const [struck, setStruck] = useState(Boolean(luckyDrop) && Boolean(prefersReducedMotion))
  const [showStrikeParticles, setShowStrikeParticles] = useState(false)
  const { value: bonusValue, start: startBonus, setNow: setBonusNow } = useCountUp(luckyDrop?.bonusGc ?? 0)
  const { clearTimeouts: clearBaseTimers, scheduleTimeout: scheduleBaseTimer } = useTimeoutRegistry()
  const { clearTimeouts: clearStrikeTimers, scheduleTimeout: scheduleStrikeTimer } = useTimeoutRegistry()
  const strikeParticles = useMemo(
    () => (luckyDrop ? createLuckyDropStrikeParticles(luckyDrop.multiplier) : []),
    [luckyDrop],
  )

  useEffect(() => {
    clearBaseTimers()
    if (prefersReducedMotion) {
      setCountNow(gcAmount)
      return
    }

    // Count-up starts quickly so receipt details appear within the first second.
    scheduleBaseTimer(() => {
      startCount(gcAmount, { durationMs: COUNT_UP_DURATION_MS })
    }, COUNT_UP_DELAY_MS)

    scheduleBaseTimer(() => {
      setShowParticles(false)
    }, 800)

    return () => {
      clearBaseTimers()
    }
  }, [gcAmount, prefersReducedMotion, startCount, setCountNow, clearBaseTimers, scheduleBaseTimer])

  useEffect(() => {
    clearStrikeTimers()
    if (!luckyDrop) return
    const drop = luckyDrop
    if (prefersReducedMotion) {
      setStruck(true)
      setBonusNow(drop.bonusGc)
      return
    }

    scheduleStrikeTimer(() => {
      setStruck(true)
      setShowStrikeParticles(true)

      // Celebratory roll of the bonus number; the receipt row stays exact throughout.
      const duration = drop.multiplier === 5 ? 1100 : 700
      setBonusNow(0)
      startBonus(drop.bonusGc, { durationMs: duration })
    }, STRIKE_BEAT_MS)

    scheduleStrikeTimer(() => {
      setShowStrikeParticles(false)
    }, STRIKE_BEAT_MS + 1100)

    return () => {
      clearStrikeTimers()
    }
  }, [luckyDrop, prefersReducedMotion, startBonus, setBonusNow, clearStrikeTimers, scheduleStrikeTimer])

  const isHero = isHeroLuckyDrop(luckyDrop)

  return (
    <PurchaseSuccessParts
      gcAmount={gcAmount}
      scAmount={scAmount}
      freeSpinsAmount={freeSpinsAmount}
      countValue={countValue}
      bonusValue={bonusValue}
      continueLabel={continueLabel}
      luckyDrop={luckyDrop}
      prefersReducedMotion={prefersReducedMotion}
      showParticles={showParticles}
      struck={struck}
      showStrikeParticles={showStrikeParticles}
      isHero={isHero}
      baseParticles={PURCHASE_SUCCESS_PARTICLES}
      strikeParticles={strikeParticles}
      onComplete={onComplete}
    />
  )
}
