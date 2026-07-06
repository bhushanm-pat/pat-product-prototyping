/**
 * BurstSparkles — one-shot radial sparkle burst for celebration moments.
 *
 * Emits a fixed number of dots outward from the center of its container,
 * fading out as they travel. Deterministic seed (based on `seed` prop) so
 * replays look consistent. Returns null under reduced motion.
 */

import React, { useMemo } from 'react'
import { m, useReducedMotion } from 'motion/react'

export interface BurstSparklesProps {
  /** Total sparkle count. Defaults to 18. */
  count?: number
  /** Entrance delay in seconds. Defaults to 0. */
  delaySec?: number
  /** Max outward radius in pixels. Defaults to 140. */
  radius?: number
  /** Stable seed so deterministic positions are reproducible. */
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

interface Spark {
  id: number
  tx: number
  ty: number
  size: number
  delay: number
  duration: number
}

/**
 * Renders the Burst Sparkles mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BurstSparkles: React.FC<BurstSparklesProps> = ({ count = 18, delaySec = 0, radius = 140, seed = 42 }) => {
  const reduce = useReducedMotion()
  const sparks = useMemo<Spark[]>(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.45
      const distance = radius * (0.55 + rand() * 0.5)
      return {
        id: i,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        size: 2 + rand() * 4,
        delay: rand() * 0.12,
        duration: 0.5 + rand() * 0.3,
      }
    })
  }, [count, radius, seed])

  if (reduce === true) return null

  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0'>
      <div className='absolute top-1/2 left-1/2 w-0 h-0'>
        {sparks.map((s) => (
          <m.span
            key={s.id}
            className='absolute rounded-full'
            style={{
              width: s.size,
              height: s.size,
              marginLeft: -s.size / 2,
              marginTop: -s.size / 2,
              background: 'var(--color-accent-secondary)',
              boxShadow: '0 0 6px 2px color-mix(in oklch, var(--color-accent-secondary) 70%, transparent)',
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{ x: s.tx, y: s.ty, opacity: [0, 1, 0], scale: [0, 1.2, 0] }}
            transition={{
              duration: s.duration,
              delay: delaySec + s.delay,
              times: [0, 0.35, 1],
              ease: [0.16, 0.84, 0.32, 1],
            }}
          />
        ))}
      </div>
    </div>
  )
}
