/**
 * Animation variant constants for the Lottery Viewer
 *
 * Extracted from LotteryViewer to keep the main component focused on
 * orchestration. Contains motion variants used across lottery modes.
 */

import type { Variants } from 'motion/react'

/** Shake animation variants for lose feedback on draw slot machine */
export const shakeVariants: Variants = {
  idle: { x: 0 },
  shake: {
    x: [0, -8, 8, -6, 6, -3, 3, 0],
    transition: {
      duration: 0.4,
      ease: 'easeOut' as const,
    },
  },
}

/** Cross-fade transition variants for mode switching */
export const crossfadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}
