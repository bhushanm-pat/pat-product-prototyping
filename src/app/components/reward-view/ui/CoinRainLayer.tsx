/**
 * CoinRainLayer — one-shot cascade of coin sprites falling from the top of the
 * container with gravity, wobble, and tumble.
 *
 * Inspired by the animations library's CelebrationEffectsCoinCascade. Capped
 * to a modest coin count so the phone-mock container stays smooth on
 * mid-tier hardware. Returns null under prefers-reduced-motion.
 */

import React, { useMemo } from 'react'
import { m, useReducedMotion } from 'motion/react'

const DEFAULT_COIN_IMAGE = '/assets/images/rewards/gold-coins-small.webp'

export interface CoinRainLayerProps {
  /** Coin count. Capped to 16. Defaults to 12. */
  coinCount?: number
  /** Override the coin image. Defaults to gold-coins-small.webp. */
  coinImage?: string
  /** Height, in pixels, the coins fall. Defaults to 480. */
  fallDistance?: number
  /** Horizontal spread across container, in pixels. Defaults to 280. */
  spread?: number
  /** Cascade total duration in seconds. Defaults to 2.4. */
  durationSec?: number
  /** Delay before the first coin starts. Defaults to 0. */
  delaySec?: number
  /** Deterministic seed for reproducible layouts. */
  seed?: number
}

function mulberry32(seed: number): () => number {
  let a = seed
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Coin {
  id: number
  startX: number
  endX: number
  size: number
  delay: number
  duration: number
  spin: number
  tumble: number
}

/**
 * Renders the Coin Rain Layer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CoinRainLayer: React.FC<CoinRainLayerProps> = ({
  coinCount = 12,
  coinImage = DEFAULT_COIN_IMAGE,
  fallDistance = 480,
  spread = 280,
  durationSec = 2.4,
  delaySec = 0,
  seed = 17,
}) => {
  const reduce = useReducedMotion()

  const coins = useMemo<Coin[]>(() => {
    const rand = mulberry32(seed)
    const count = Math.min(coinCount, 16)
    const streamPositions = [-spread / 3, 0, spread / 3]
    return Array.from({ length: count }, (_, i) => {
      const streamX = streamPositions[i % streamPositions.length] ?? 0
      const startX = streamX + (rand() - 0.5) * 40
      const endX = streamX + (rand() - 0.5) * 90
      return {
        id: i,
        startX,
        endX,
        size: 18 + rand() * 12,
        delay: (i / count) * (durationSec * 0.55) + rand() * 0.15,
        duration: durationSec * (0.7 + rand() * 0.3),
        spin: (rand() > 0.5 ? 1 : -1) * (360 + rand() * 360),
        tumble: (rand() - 0.5) * 220,
      }
    })
  }, [coinCount, durationSec, seed, spread])

  if (reduce === true) return null

  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0 overflow-hidden'>
      {coins.map((c) => (
        <m.img
          key={c.id}
          src={coinImage}
          alt=''
          className='absolute'
          style={{
            left: '50%',
            top: -40,
            width: c.size,
            height: c.size,
            marginLeft: -c.size / 2,
            willChange: 'transform, opacity',
            filter: 'drop-shadow(0 3px 4px color-mix(in oklch, var(--color-base-0) 45%, transparent))',
          }}
          initial={{ x: c.startX, y: 0, opacity: 0, rotateY: 0, rotateZ: 0 }}
          animate={{
            x: [c.startX, c.startX + c.tumble * 0.5, c.endX],
            y: [0, fallDistance * 0.55, fallDistance],
            opacity: [0, 1, 0.9, 0],
            rotateY: [0, c.spin * 0.5, c.spin],
            rotateZ: [0, c.tumble * 0.3, c.tumble],
          }}
          transition={{
            duration: c.duration,
            delay: delaySec + c.delay,
            times: [0, 0.5, 1],
            ease: [0.32, 0, 0.67, 0],
            opacity: {
              duration: c.duration,
              delay: delaySec + c.delay,
              times: [0, 0.15, 0.8, 1],
            },
          }}
        />
      ))}
    </div>
  )
}
