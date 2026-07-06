/**
 * Shared Animation Variants
 *
 * Centralized animation variants for dialog components.
 * Provides factory functions for common animation patterns with configurable timing.
 *
 * @example
 * ```tsx
 * import { fadeInUp, staggeredScale, springScaleIn } from '@/app/animations/sharedVariants'
 *
 * const contentVariants = fadeInUp({ duration: 0.3, delay: 0.2 })
 * const cardVariants = staggeredScale({ staggerDelay: 0.05 })
 * const iconVariants = springScaleIn({ delay: 0.1 })
 * ```
 */

import type { Variants } from 'motion/react'

// =============================================================================
// TYPES
// =============================================================================

interface TimingOptions {
  /** Animation duration in seconds */
  duration?: number
  /** Delay before animation starts in seconds */
  delay?: number
}

interface StaggeredOptions extends TimingOptions {
  /** Delay between each item in seconds */
  staggerDelay?: number
  /** Base delay before first item animates */
  baseDelay?: number
  /** Maximum total stagger delay (caps index * staggerDelay to prevent long waits on large lists) */
  maxStaggerDelay?: number
}

interface SpringOptions {
  /** Spring stiffness */
  stiffness?: number
  /** Spring damping */
  damping?: number
  /** Delay before animation starts */
  delay?: number
}

// =============================================================================
// FADE IN UP
// =============================================================================

/**
 * Fade in with upward motion.
 * Used for content sections, buttons, and general reveal animations.
 *
 * @param options - Timing configuration
 * @returns Motion variants for fade-in-up animation
 *
 * @example
 * ```tsx
 * const contentVariants = fadeInUp()
 * const buttonVariants = fadeInUp({ delay: 0.5 })
 * ```
 */
export function fadeInUp(options: TimingOptions = {}): Variants {
  const { duration = 0.3, delay = 0 } = options

  return {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, delay },
    },
  }
}

// =============================================================================
// FADE IN DOWN
// =============================================================================

/**
 * Fade in with downward motion.
 * Used for dropdowns and top-anchored elements.
 *
 * @param options - Timing configuration
 * @returns Motion variants for fade-in-down animation
 */
export function fadeInDown(options: TimingOptions = {}): Variants {
  const { duration = 0.3, delay = 0 } = options

  return {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, delay },
    },
  }
}

// =============================================================================
// FADE IN LEFT/RIGHT
// =============================================================================

/**
 * Fade in from the left.
 * Used for slide-in list items.
 *
 * @param options - Timing configuration
 * @returns Motion variants for fade-in-left animation
 */
export function fadeInLeft(options: TimingOptions = {}): Variants {
  const { duration = 0.3, delay = 0 } = options

  return {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration, delay },
    },
  }
}

// =============================================================================
// STAGGERED ANIMATIONS
// =============================================================================

/**
 * Staggered scale animation for lists/grids.
 * Each item scales in with a delay based on its index.
 *
 * @param options - Stagger configuration
 * @returns Motion variants with custom prop for index
 *
 * @example
 * ```tsx
 * const cardVariants = staggeredScale({ staggerDelay: 0.05 })
 *
 * {items.map((item, i) => (
 *   <m.div custom={i} variants={cardVariants} />
 * ))}
 * ```
 */
export function staggeredScale(options: StaggeredOptions = {}): Variants {
  const { duration = 0.2, staggerDelay = 0.05, baseDelay = 0, maxStaggerDelay = 1 } = options

  return {
    hidden: { opacity: 0, scale: 0.9 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: baseDelay + Math.min(i * staggerDelay, maxStaggerDelay), duration },
    }),
  }
}

/**
 * Staggered fade-in from left for list items.
 * Each item slides in from the left with index-based delay.
 *
 * @param options - Stagger configuration
 * @returns Motion variants with custom prop for index
 */
export function staggeredFadeInLeft(options: StaggeredOptions = {}): Variants {
  const { duration = 0.3, staggerDelay = 0.1, baseDelay = 0, maxStaggerDelay = 1 } = options

  return {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: baseDelay + Math.min(i * staggerDelay, maxStaggerDelay), duration },
    }),
  }
}

/**
 * Staggered fade-in-up for lists.
 * Each item fades in and moves up with index-based delay.
 *
 * @param options - Stagger configuration
 * @returns Motion variants with custom prop for index
 */
export function staggeredFadeInUp(options: StaggeredOptions = {}): Variants {
  const { duration = 0.3, staggerDelay = 0.1, baseDelay = 0, maxStaggerDelay = 1 } = options

  return {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: baseDelay + Math.min(i * staggerDelay, maxStaggerDelay), duration },
    }),
  }
}

// =============================================================================
// SPRING ANIMATIONS
// =============================================================================

/**
 * Spring-based scale-in animation.
 * Used for icons and emphasis elements.
 *
 * @param options - Spring configuration
 * @returns Motion variants with spring transition
 *
 * @example
 * ```tsx
 * const iconVariants = springScaleIn({ delay: 0.1 })
 * ```
 */
export function springScaleIn(options: SpringOptions = {}): Variants {
  const { stiffness = 200, damping = 15, delay = 0 } = options

  return {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness,
        damping,
        delay,
      },
    },
  }
}

/**
 * Spring-based scale with rotation.
 * Used for success checkmarks and celebratory icons.
 *
 * @param options - Spring configuration
 * @returns Motion variants with spring transition and rotation
 */
export function springScaleRotate(options: SpringOptions = {}): Variants {
  const { stiffness = 200, damping = 12, delay = 0 } = options

  return {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: 'spring',
        stiffness,
        damping,
        delay,
      },
    },
  }
}

// =============================================================================
// LIST CONTAINER VARIANTS
// =============================================================================

/**
 * Container variant for staggered children.
 * Used to orchestrate stagger animations.
 *
 * @param options - Stagger configuration
 * @returns Motion variants for parent container
 *
 * @example
 * ```tsx
 * <m.ul variants={listContainer()}>
 *   <m.li variants={staggeredFadeInUp()} />
 * </m.ul>
 * ```
 */
export function listContainer(options: StaggeredOptions = {}): Variants {
  const { staggerDelay = 0.1, delay = 0 } = options

  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay,
        staggerChildren: staggerDelay,
      },
    },
  }
}

// =============================================================================
// PRE-CONFIGURED VARIANTS (for backward compatibility)
// =============================================================================

/** Standard content reveal animation */
export const contentVariants = fadeInUp({ duration: 0.3 })

/** Standard button reveal animation with delay */
export const buttonVariants = fadeInUp({ duration: 0.3, delay: 0.5 })

/** Standard card stagger animation */
export const cardVariants = staggeredScale({ staggerDelay: 0.05, duration: 0.2 })

/** Standard icon spring animation */
export const iconVariants = springScaleIn({ delay: 0.1 })

/** Success icon with rotation */
export const successIconVariants = springScaleRotate({ delay: 0.1 })

/** Standard list item stagger */
export const itemVariants = staggeredFadeInLeft({ staggerDelay: 0.1, baseDelay: 0.2 })
