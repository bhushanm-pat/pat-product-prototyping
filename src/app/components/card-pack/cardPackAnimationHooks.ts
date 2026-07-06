import { useEffect, useMemo, useState } from 'react'
import { useTimedSequence, type TimedStep } from '@/app/hooks/useTimedSequence'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { FAN_POSITIONS, type CardData, type ConfettiData, type FanPosition, type PackPhase } from './CardPackParts'
import { FIVE_STAR_HOLD_MS, FLIP_INTERVAL_MS, buildFlipSchedule } from './flipSchedule'

const ANTICIPATION_MS = 700
const BURST_MS = 1700
const FAN_MS = 2200
const FLIP_MS = 3000
const CONFETTI_COUNT = 16

type RngFunction = () => number

export const COLLECT_DISMISS_MS = 800
export const CONFETTI_DELAY_MS = 200
export const DEFAULT_CARD_COUNT = 5
export const DEFAULT_FAN_POSITION: FanPosition = { x: 0, y: -8, rotate: 0 }

/** Return stable fan coordinates for the number of cards in the opened pack. */
export function getFanPositions(count: number): FanPosition[] {
  const layouts: Record<number, FanPosition[]> = {
    1: [{ x: 0, y: -8, rotate: 0 }],
    2: [
      { x: -58, y: 6, rotate: -6 },
      { x: 58, y: 6, rotate: 6 },
    ],
    3: [
      { x: -72, y: 12, rotate: -8 },
      { x: 0, y: -8, rotate: 0 },
      { x: 72, y: 12, rotate: 8 },
    ],
    4: [
      { x: -90, y: 16, rotate: -10 },
      { x: -30, y: 2, rotate: -3 },
      { x: 30, y: 2, rotate: 3 },
      { x: 90, y: 16, rotate: 10 },
    ],
    5: FAN_POSITIONS,
  }
  return layouts[count] ?? FAN_POSITIONS
}

/** Create randomized confetti particles for the pack fan reveal. */
export function createConfetti(rng: RngFunction = Math.random): ConfettiData[] {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    id: i,
    angle: rng() * Math.PI * 2,
    distance: 60 + rng() * 120,
    rotation: (rng() > 0.5 ? 1 : -1) * (90 + rng() * 270),
    size: 3 + rng() * 5,
  }))
}

/** Advance the pack opening animation through arrival, anticipation, burst, fan, and flip phases. */
export function usePackPhase(): PackPhase {
  const [phase, setPhase] = useState<PackPhase>('arrival')
  const phaseSteps = useMemo<readonly TimedStep[]>(
    () => [
      {
        delay: ANTICIPATION_MS,
        callback: () => {
          setPhase('anticipation')
        },
      },
      {
        delay: BURST_MS,
        callback: () => {
          setPhase('burst')
        },
      },
      {
        delay: FAN_MS,
        callback: () => {
          setPhase('fan')
        },
      },
      {
        delay: FLIP_MS,
        callback: () => {
          setPhase('flip')
        },
      },
    ],
    [],
  )
  useTimedSequence(phaseSteps)
  return phase
}

/** Track flip and five-star hold state from the precomputed flip schedule. */
export function useFlipStates(phase: PackPhase, rarities: readonly number[]) {
  const cardCount = rarities.length
  const [flipped, setFlipped] = useState<boolean[]>(() => Array<boolean>(cardCount).fill(false))
  const [holding, setHolding] = useState<boolean[]>(() => Array<boolean>(cardCount).fill(false))
  const schedule = useMemo(() => buildFlipSchedule(rarities, prefersReducedMotion()), [rarities])

  const flipSteps = useMemo<readonly TimedStep[]>(
    () =>
      phase === 'flip'
        ? schedule.flatMap((entry, i) => {
            const steps: TimedStep[] = []
            if (entry.holdFrom !== null) {
              steps.push({
                delay: entry.holdFrom,
                callback: () => {
                  setHolding((prev) => replaceAt(prev, i, true))
                },
              })
            }
            steps.push({
              delay: entry.flipAt,
              callback: () => {
                setFlipped((prev) => replaceAt(prev, i, true))
                setHolding((prev) => (prev[i] ? replaceAt(prev, i, false) : prev))
              },
            })
            return steps
          })
        : [],
    [phase, schedule],
  )
  useTimedSequence(flipSteps)

  return { flipped, holding }
}

/** Mark cards whose rarity burst has already been emitted after a flip. */
export function useBurstedCards(flipped: readonly boolean[], cardCount: number): boolean[] {
  const [burstedCards, setBurstedCards] = useState<boolean[]>(() => Array<boolean>(cardCount).fill(false))
  useEffect(() => {
    flipped.forEach((isFlipped, i) => {
      if (isFlipped && !burstedCards[i]) {
        setBurstedCards((prev) => replaceAt(prev, i, true))
      }
    })
  }, [flipped, burstedCards])
  return burstedCards
}

/** Return true once the final flip plus any legendary holds have completed. */
export function useIdleAfterFlip(phase: PackPhase, rarities: readonly number[]): boolean {
  const [isIdle, setIsIdle] = useState(false)
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  useEffect(() => {
    clearTimeouts()
    if (phase !== 'flip') return
    const holdCount = rarities.filter((rarity) => rarity === 5).length
    const idleMs = rarities.length * FLIP_INTERVAL_MS + holdCount * FIVE_STAR_HOLD_MS + 400
    scheduleTimeout(() => {
      setIsIdle(true)
    }, idleMs)
    return clearTimeouts
  }, [phase, rarities, clearTimeouts, scheduleTimeout])
  return isIdle
}

/** Delay the collect CTA until the idle fan has been visible long enough to read. */
export function useCollectPromptVisible(isIdle: boolean): boolean {
  const [showCollect, setShowCollect] = useState(false)
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  useEffect(() => {
    clearTimeouts()
    if (!isIdle) return
    scheduleTimeout(() => {
      setShowCollect(true)
    }, 600)
    return clearTimeouts
  }, [isIdle, clearTimeouts, scheduleTimeout])
  return showCollect
}

/** Schedule and clean up the full-screen flash for rare high-value cards. */
export function useHighRarityFlash(
  cards: readonly Pick<CardData, 'rarity'>[],
  flipped: readonly boolean[],
  burstedCards: readonly boolean[],
): number | null {
  const [activeFlash, setActiveFlash] = useState<number | null>(null)
  const { clearTimeouts: clearFlashTimeouts, scheduleTimeout: scheduleFlashTimeout } = useTimeoutRegistry()

  useEffect(() => {
    clearFlashTimeouts()
    setActiveFlash(null)
  }, [cards, clearFlashTimeouts])
  useEffect(() => {
    flipped.forEach((isFlipped, i) => {
      const card = cards[i]
      if (isFlipped && !burstedCards[i] && card && card.rarity >= 4) {
        scheduleHighRarityFlash(setActiveFlash, scheduleFlashTimeout, card.rarity)
      }
    })
  }, [flipped, burstedCards, cards, scheduleFlashTimeout])

  return activeFlash
}

/** Delay confetti until the fan layout has landed. */
export function useShowConfetti(phase: PackPhase): boolean {
  const [showConfetti, setShowConfetti] = useState(false)
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  useEffect(() => {
    clearTimeouts()
    if (phase !== 'fan') return
    scheduleTimeout(() => {
      setShowConfetti(true)
    }, CONFETTI_DELAY_MS)
    return clearTimeouts
  }, [phase, clearTimeouts, scheduleTimeout])
  return showConfetti
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function replaceAt(values: readonly boolean[], index: number, value: boolean): boolean[] {
  const next = [...values]
  next[index] = value
  return next
}

function scheduleHighRarityFlash(
  setActiveFlash: (rarity: number | null) => void,
  scheduleTimeout: (callback: () => void, delay: number) => ReturnType<typeof setTimeout>,
  rarity: number,
): void {
  setActiveFlash(rarity)

  scheduleTimeout(() => {
    setActiveFlash(null)
  }, 400)
}
