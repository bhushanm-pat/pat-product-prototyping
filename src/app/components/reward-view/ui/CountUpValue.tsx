/**
 * CountUpValue — display wrapper that animates a number from 0 to `target`.
 *
 * Uses `useCountUp` under the hood; accepts a format function so currency and
 * compact suffixes (K/M) are rendered correctly at each frame.
 */

import React from 'react'
import { useTransform } from 'motion/react'
import { m } from 'motion/react'
import { formatCompact } from '@/app/utils/formatUtils'
import { useCountUp } from './useCountUp'

export interface CountUpValueProps {
  /** Final numeric value to count up to. */
  target: number
  /** Formatter applied at every frame. Defaults to compact (K/M). */
  format?: (value: number) => string
  /** Duration of the count-up in seconds. Defaults to 0.9. */
  durationSec?: number
  /** Delay before the count-up begins, in seconds. */
  delaySec?: number
  /** Optional className forwarded to the root span. */
  className?: string
  /** Optional inline style forwarded to the root span. */
  style?: React.CSSProperties
}

const DEFAULT_FORMAT = (value: number): string => formatCompact(Math.round(value))

/**
 * Renders the Count Up Value mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CountUpValue: React.FC<CountUpValueProps> = ({
  target,
  format = DEFAULT_FORMAT,
  durationSec,
  delaySec,
  className,
  style,
}) => {
  const motionValue = useCountUp({ target, durationSec, delaySec })
  const display = useTransform(motionValue, (latest) => format(latest))
  return (
    <m.span className={className} style={style}>
      {display}
    </m.span>
  )
}
