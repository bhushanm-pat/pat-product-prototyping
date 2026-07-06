/**
 * MetallicHeadline — per-char drop reveal with stacked shadow depth.
 *
 * Designed for "Big Win" / "Jackpot" style marquees. Uses three visual layers
 * (far shadow, mid shadow, main text) to build depth, and per-character
 * entrance drops similar to the animations library's TextEffectsEpicWin.
 * Colors derive from brand tokens so PlayFame and MegaBonanza style it without
 * code changes.
 */

import React, { useMemo } from 'react'
import { m, useReducedMotion } from 'motion/react'

export interface MetallicHeadlineProps {
  text: string
  /** Per-char entrance stagger in seconds. Defaults to 0.04. */
  stagger?: number
  /** Delay before the first char animates (seconds). */
  delay?: number
  /** Optional className for the root wrapper. */
  className?: string
}

/**
 * Split into graphemes so emoji-like sequences stay intact when present.
 */
function useGraphemes(text: string): string[] {
  return useMemo(() => {
    const SegmenterCtor = (globalThis as { Intl: typeof Intl }).Intl.Segmenter
    if (typeof SegmenterCtor === 'function') {
      const segmenter = new SegmenterCtor(undefined, { granularity: 'grapheme' })
      return Array.from(segmenter.segment(text), (s) => s.segment)
    }
    return text.split('')
  }, [text])
}

/**
 * Renders the Metallic Headline mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const MetallicHeadline: React.FC<MetallicHeadlineProps> = ({ text, stagger = 0.04, delay = 0, className }) => {
  const chars = useGraphemes(text)
  const reduce = useReducedMotion()

  const shineDelay = delay + 0.25 + chars.length * stagger

  return (
    <div className={className} aria-label={text} style={{ position: 'relative', display: 'inline-block' }}>
      <m.div
        aria-hidden='true'
        className='absolute inset-0 blur-[3px]'
        style={{ color: 'var(--color-accent-primary-25)', opacity: 0.4 }}
        initial={reduce === true ? { opacity: 0.3, y: 6 } : { opacity: 0, y: 10, scale: 1.15 }}
        animate={{ opacity: 0.35, y: 6, scale: 1 }}
        transition={{ duration: 0.45, delay }}
      >
        {text}
      </m.div>

      <m.div
        aria-hidden='true'
        className='absolute inset-0'
        style={{ color: 'var(--color-accent-primary-50)', opacity: 0.65 }}
        initial={reduce === true ? { opacity: 0.6, y: 3 } : { opacity: 0, y: 5, scale: 1.08 }}
        animate={{ opacity: 0.65, y: 3, scale: 1 }}
        transition={{ duration: 0.4, delay: delay + 0.04 }}
      >
        {text}
      </m.div>

      <div className='relative inline-flex justify-center'>
        {chars.map((char, i) => (
          <m.span
            key={`${char}-${String(i)}`}
            className='inline-block'
            style={{
              color: 'var(--color-accent-secondary)',
              textShadow:
                'var(--shadow-text), 0 2px 0 var(--color-accent-primary-50), 0 3px 6px color-mix(in oklch, var(--color-base-0) 55%, transparent)',
              WebkitTextStroke: '0.6px var(--color-accent-primary-75)',
            }}
            initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.55, rotateY: -80 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
            transition={{
              duration: reduce === true ? 0.2 : 0.55,
              delay: delay + 0.1 + i * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </m.span>
        ))}
        {reduce !== true && (
          <m.span
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              background:
                'linear-gradient(110deg, transparent 35%, color-mix(in oklch, var(--color-base-100) 55%, transparent) 50%, transparent 65%)',
              mixBlendMode: 'overlay',
            }}
            initial={{ opacity: 0, x: '-120%' }}
            animate={{ opacity: [0, 0.9, 0], x: ['-120%', '120%', '120%'] }}
            transition={{
              duration: 1.2,
              delay: shineDelay,
              ease: [0.22, 1, 0.36, 1],
              times: [0, 0.5, 1],
              repeat: Infinity,
              repeatDelay: 2.2,
            }}
          />
        )}
      </div>
    </div>
  )
}
