import { useEffect, useMemo } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import {
  createCoinParticles,
  createCoinSparkles,
  createCoinTrajectories,
  createPreBurstParticles,
  type CoinData,
  type ParticleData,
  type PreBurstParticleData,
  type SparkleData,
} from './coinsFountainModel'
import { CoinsFountainStage } from './ModalCelebrationsCoinsFountain.parts'

export interface CoinFountainProps {
  /** X coordinate of the fountain origin */
  originX: number
  /** Y coordinate of the fountain origin */
  originY: number
  /** Number of coins to spawn */
  coinCount?: number
  /** Duration of the animation in seconds */
  duration?: number
  /** Callback when animation completes */
  onComplete?: () => void
}

/**
 * Renders the Modal Celebrations Coins Fountain mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ModalCelebrationsCoinsFountain = ({
  originX,
  originY,
  coinCount = 35,
  duration = 2.8,
  onComplete,
}: CoinFountainProps) => {
  const { clearTimeouts: clearCompleteTimer, scheduleTimeout: scheduleCompleteTimer } = useTimeoutRegistry()

  // Pre-calculate all coin trajectories
  const coins = useMemo<CoinData[]>(() => {
    return createCoinTrajectories({ coinCount, originX, originY })
  }, [coinCount, originX, originY])

  // Pre-calculate particles (3-4 per coin for total ~80-100 particles)
  const particles = useMemo<ParticleData[]>(() => {
    return createCoinParticles(coins)
  }, [coins])

  // Pre-calculate sparkles at apex points (sample 20 coins)
  const sparkles = useMemo<SparkleData[]>(() => {
    return createCoinSparkles(coins)
  }, [coins])

  // Pre-burst particles (8 small particles)
  const preBurstParticles = useMemo<PreBurstParticleData[]>(() => {
    return createPreBurstParticles()
  }, [])

  useEffect(() => {
    clearCompleteTimer()
    if (!onComplete) return
    scheduleCompleteTimer(onComplete, duration * 1000)
    return clearCompleteTimer
  }, [duration, onComplete, clearCompleteTimer, scheduleCompleteTimer])

  return (
    <CoinsFountainStage
      coins={coins}
      duration={duration}
      originX={originX}
      originY={originY}
      particles={particles}
      preBurstParticles={preBurstParticles}
      sparkles={sparkles}
    />
  )
}
