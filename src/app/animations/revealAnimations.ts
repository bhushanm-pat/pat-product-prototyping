// Export types
export type { AnimationType, RevealAnimation } from './types'
import type { AnimationType, RevealAnimation } from './types'

// Import all animation variants
import { crystalShimmer } from './variants/crystalShimmer'
import { elasticBounce } from './variants/elasticBounce'
import { fadeSlide } from './variants/fadeSlide'
import { flipReveal } from './variants/flipReveal'
import { glitchSnap } from './variants/glitchSnap'
import { none } from './variants/none'
import { orbitalReveal } from './variants/orbitalReveal'
import { scaleRotate } from './variants/scaleRotate'
import { silkUnfold } from './variants/silkUnfold'
import { springPhysics } from './variants/springPhysics'
import { staggerInView } from './variants/staggerInView'
import { velvetCascade } from './variants/velvetCascade'

// Build the animations record
export const revealAnimations: Record<AnimationType, RevealAnimation> = {
  'stagger-inview': staggerInView,
  'scale-rotate': scaleRotate,
  'flip-reveal': flipReveal,
  'spring-physics': springPhysics,
  'fade-slide': fadeSlide,
  'elastic-bounce': elasticBounce,
  'orbital-reveal': orbitalReveal,
  'glitch-snap': glitchSnap,
  'silk-unfold': silkUnfold,
  'crystal-shimmer': crystalShimmer,
  'velvet-cascade': velvetCascade,
  none,
}

/**
 * Get animation configuration by type
 */
export function getRevealAnimation(type: AnimationType): RevealAnimation {
  return revealAnimations[type]
}

/**
 * Get all available animation types for selection
 */
export function getAnimationOptions(): Array<{
  value: AnimationType
  label: string
  description: string
}> {
  return Object.values(revealAnimations).map((anim) => ({
    value: anim.id,
    label: anim.name,
    description: anim.description,
  }))
}
