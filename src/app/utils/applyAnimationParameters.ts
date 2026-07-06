import type { Variants } from 'motion/react'
import type { RevealAnimation } from '@/app/animations/revealAnimations'
import type { AnimationParameters } from '@/app/types/animationParameters'

/**
 * Deep clone and apply parameters to animation variants
 */
export function applyAnimationParameters(
  baseAnimation: RevealAnimation,
  parameters: AnimationParameters,
): RevealAnimation {
  // Deep clone to avoid mutating the original
  const cloned = structuredClone(baseAnimation)

  // Recursively apply parameters to all variant objects
  return {
    ...cloned,
    containerVariants: applyToVariant(cloned.containerVariants, parameters, true),
    layer1Variants: applyToVariant(cloned.layer1Variants, parameters, false),
    layer2Variants: applyToVariant(cloned.layer2Variants, parameters, false),
    layer3Variants: applyToVariant(cloned.layer3Variants, parameters, false),
  }
}

/**
 * Apply parameters to a variant object (recursive for all states)
 */
function applyToVariant(variant: Variants, parameters: AnimationParameters, isContainer: boolean): Variants {
  const result: Record<string, unknown> = {}

  // Process each state in the variant (hidden, visible, etc.)
  for (const [key, value] of Object.entries(variant)) {
    if (isRecord(value)) {
      result[key] = applyToState(value, parameters, isContainer)
    } else {
      result[key] = value
    }
  }

  return result as Variants
}

/**
 * Apply parameters to a single state object
 */
function applyToState(
  state: Record<string, unknown>,
  parameters: AnimationParameters,
  isContainer: boolean,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...state }

  applyWobbleParameters(result, parameters)
  applyOrbitalParameters(result, parameters)

  // If this state has a transition, apply parameters to it
  if (isRecord(result.transition)) {
    result.transition = applyToTransition(result.transition, parameters, isContainer)
  }

  return result
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function scaleAroundOne(value: number, intensity: number, passthroughValues = new Set([0])): number {
  if (passthroughValues.has(value)) return value
  return 1.0 + (value - 1.0) * intensity
}

function applyWobbleParameters(result: Record<string, unknown>, parameters: AnimationParameters): void {
  if (!parameters.wobble) return

  const intensity = parameters.wobble.wobbleIntensity
  if (Array.isArray(result.scale)) result.scale = result.scale.map((value: number) => scaleAroundOne(value, intensity))
  if (Array.isArray(result.scaleX))
    result.scaleX = result.scaleX.map((value: number) => scaleAroundOne(value, intensity))
  if (Array.isArray(result.scaleY)) {
    result.scaleY = result.scaleY.map((value: number) => scaleAroundOne(value, intensity, new Set([0, 1])))
  }
  if (Array.isArray(result.rotate)) result.rotate = result.rotate.map((value: number) => value * intensity)
}

function applyOrbitalParameters(result: Record<string, unknown>, parameters: AnimationParameters): void {
  if (!parameters.orbital) return

  const distanceScale = parameters.orbital.orbitDistance / 100
  if (typeof result.x === 'number' && result.x !== 0) result.x *= distanceScale
  if (typeof result.y === 'number' && result.y !== 0) result.y *= distanceScale
}

/**
 * Apply parameters to a transition object
 */
function applyToTransition(
  transition: Record<string, unknown>,
  parameters: AnimationParameters,
  isContainer: boolean,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...transition }

  if (isContainer) applyContainerTransitionParameters(result, parameters)
  applySpringParameters(result, parameters)
  applyDurationScale(result, parameters.durationScale || 1)

  return result
}

function applyContainerTransitionParameters(result: Record<string, unknown>, parameters: AnimationParameters): void {
  if (result.staggerChildren !== undefined) result.staggerChildren = parameters.staggerChildren
  if (result.delayChildren !== undefined) result.delayChildren = parameters.delayChildren
}

function applySpringParameters(result: Record<string, unknown>, parameters: AnimationParameters): void {
  if (result.type !== 'spring' || !parameters.spring) return

  if (typeof result.stiffness === 'number') result.stiffness = parameters.spring.stiffness
  if (typeof result.damping === 'number') result.damping = parameters.spring.damping
  if (typeof result.mass === 'number') result.mass = parameters.spring.mass
}

function applyDurationScale(result: Record<string, unknown>, durationScale: number): void {
  if (typeof result.duration === 'number') {
    result.duration *= durationScale
    return
  }
  if (result.type !== 'spring' || durationScale === 1) return

  if (typeof result.stiffness === 'number') result.stiffness /= durationScale * durationScale
  if (typeof result.damping === 'number') result.damping /= durationScale
}
