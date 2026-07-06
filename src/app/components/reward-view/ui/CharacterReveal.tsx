/**
 * CharacterReveal — Epic-Win-style headline reveal.
 *
 * Inspired by the animations project's TextEffectsEpicWin. Each character drops
 * in and spins to 0deg with a per-char glow burst and stacked shadow layers
 * (far / mid) for depth. Tokens drive color so the component adopts the active
 * brand automatically.
 */

import React, { useMemo } from 'react'
import { m, useReducedMotion } from 'motion/react'

export interface CharacterRevealProps {
  /** Headline text. */
  text: string
  /** Optional per-char stagger in seconds. Defaults to 0.04. */
  stagger?: number
  /** Optional delay before the first char animates (seconds). */
  delay?: number
  /** Optional className for the root wrapper. */
  className?: string
}

/**
 * Renders the Character Reveal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CharacterReveal: React.FC<CharacterRevealProps> = ({ text, stagger = 0.04, delay = 0, className }) => {
  // Use Intl.Segmenter where available so we don't split emoji/rich chars.
  const chars = useMemo(() => {
    const SegmenterCtor = (globalThis as { Intl: typeof Intl }).Intl.Segmenter
    if (typeof SegmenterCtor === 'function') {
      const segmenter = new SegmenterCtor(undefined, { granularity: 'grapheme' })
      return Array.from(segmenter.segment(text), (s) => s.segment)
    }
    return text.split('')
  }, [text])
  const reduce = useReducedMotion()

  return (
    <div className={className} aria-label={text}>
      {/* Back shadow layer for depth */}
      <m.div
        aria-hidden='true'
        className='absolute inset-0 text-[var(--color-accent-primary-25)] opacity-30 blur-[2px]'
        initial={reduce === true ? { opacity: 0.3, y: 6 } : { opacity: 0, y: 10, scale: 1.15 }}
        animate={{ opacity: 0.3, y: 6, scale: 1 }}
        transition={{ duration: 0.4, delay }}
      >
        {text}
      </m.div>
      {/* Mid shadow layer */}
      <m.div
        aria-hidden='true'
        className='absolute inset-0 text-[var(--color-accent-primary-50)] opacity-60'
        initial={reduce === true ? { opacity: 0.6, y: 3 } : { opacity: 0, y: 5, scale: 1.08 }}
        animate={{ opacity: 0.6, y: 3, scale: 1 }}
        transition={{ duration: 0.36, delay: delay + 0.04 }}
      >
        {text}
      </m.div>
      {/* Main text with per-char drop */}
      <div className='relative inline-flex justify-center'>
        {chars.map((char, i) => (
          <m.span
            key={`${char}-${String(i)}`}
            className='inline-block text-[var(--color-text-primary)]'
            initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.5, rotateY: -90 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
            transition={{
              duration: reduce === true ? 0.2 : 0.55,
              delay: delay + 0.1 + i * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ textShadow: 'var(--shadow-text)' }}
          >
            {char === ' ' ? '\u00A0' : char}
          </m.span>
        ))}
      </div>
    </div>
  )
}
