import type {
  AnimationParameters,
  AnimationType,
  OrbitalParameters,
  SpringPhysicsParameters,
  WobbleParameters,
} from '@/app/types/animationParameters'
import { defaultAnimationParameters } from '@/app/types/animationParameters'
import { clampNumber } from '@/demo-ui/components/ui/forms/numberStep'

/** Valid animation type values for validation, derived from parameter defaults. */
const VALID_ANIMATION_TYPES = new Set<string>(Object.keys(defaultAnimationParameters))

/**
 * Human-readable labels for each animation type.
 */
const ANIMATION_TYPE_LABELS: Record<AnimationType, string> = {
  'stagger-inview': 'Stagger In View',
  'spring-physics': 'Spring Physics',
  'flip-reveal': 'Flip Reveal',
  'orbital-reveal': 'Orbital Reveal',
  'fade-slide': 'Fade Slide',
  'elastic-bounce': 'Elastic Bounce',
  'scale-rotate': 'Scale Rotate',
  'glitch-snap': 'Glitch Snap',
  'silk-unfold': 'Silk Unfold',
  'crystal-shimmer': 'Crystal Shimmer',
  'velvet-cascade': 'Velvet Cascade',
  none: 'None',
}

function exhaustiveAnimationOrder<T extends readonly AnimationType[]>(
  order: [AnimationType] extends [T[number]] ? T : never,
): T {
  return order
}

/** Display order for the animation selector. */
const ANIMATION_TYPE_ORDER = exhaustiveAnimationOrder([
  'stagger-inview',
  'spring-physics',
  'flip-reveal',
  'orbital-reveal',
  'fade-slide',
  'elastic-bounce',
  'scale-rotate',
  'glitch-snap',
  'silk-unfold',
  'crystal-shimmer',
  'velvet-cascade',
  'none',
] as const)

/** Type selector options derived from the source-of-truth label map. */
export const ANIMATION_TYPE_OPTIONS: { value: AnimationType; label: string }[] = ANIMATION_TYPE_ORDER.map((value) => ({
  value,
  label: ANIMATION_TYPE_LABELS[value],
}))

export interface RevealAnimationPreset {
  id: string
  label: string
  type: AnimationType
  durationScale?: number
  staggerChildren?: number
  delayChildren?: number
  wobbleIntensity?: number
}

/** Opinionated presets for quick prototype review. */
export const REVEAL_ANIMATION_PRESETS: RevealAnimationPreset[] = [
  { id: 'off', label: 'Off', type: 'none' },
  { id: 'calm', label: 'Calm', type: 'fade-slide', durationScale: 0.9, staggerChildren: 0.06, delayChildren: 0.05 },
  {
    id: 'bounce',
    label: 'Bounce',
    type: 'elastic-bounce',
    durationScale: 0.9,
    staggerChildren: 0.05,
    wobbleIntensity: 1.4,
  },
  { id: 'glitch', label: 'Glitch', type: 'glitch-snap', durationScale: 0.7, staggerChildren: 0.03, delayChildren: 0 },
]

export const FALLBACK_ANIMATION_TYPE: AnimationType = 'stagger-inview'

const PARAMETER_RANGES = {
  damping: { min: 5, max: 50 },
  delayChildren: { min: 0, max: 2 },
  durationScale: { min: 0.5, max: 3 },
  mass: { min: 0.1, max: 3 },
  orbitDistance: { min: 50, max: 200 },
  staggerChildren: { min: 0, max: 0.5 },
  stiffness: { min: 50, max: 500 },
  wobbleIntensity: { min: 0.5, max: 2 },
} as const

interface ImportedAnimationParameters {
  delayChildren?: number
  durationScale?: number
  orbital?: Partial<OrbitalParameters>
  spring?: Partial<SpringPhysicsParameters>
  staggerChildren?: number
  wobble?: Partial<WobbleParameters>
}

export interface ParsedAnimationImport {
  animationType: AnimationType
  parameters: ImportedAnimationParameters
}

type ParseAnimationImportResult = { ok: true; config: ParsedAnimationImport } | { ok: false; error: string }

interface RawAnimationImport {
  animationType?: unknown
  parameters?: unknown
}

interface RawAnimationParameters {
  delayChildren?: unknown
  durationScale?: unknown
  orbital?: { orbitDistance?: unknown }
  spring?: { damping?: unknown; mass?: unknown; stiffness?: unknown }
  staggerChildren?: unknown
  wobble?: { wobbleIntensity?: unknown }
}

/**
 * Creates the JSON payload exported from the reveal animation controls.
 */
export function createRevealAnimationExportPayload(
  animationType: AnimationType,
  parameters: AnimationParameters,
): Record<string, unknown> {
  return {
    version: '1.0',
    timestamp: new Date().toISOString(),
    animationType,
    parameters,
  }
}

/**
 * Creates the downloaded filename for an exported animation config.
 */
export function createRevealAnimationExportFilename(animationType: AnimationType): string {
  return `animation-${animationType}-${String(Date.now())}.json`
}

/**
 * Parses and bounds a reveal animation import file.
 */
export function parseRevealAnimationImport(content: string): ParseAnimationImportResult {
  let data: RawAnimationImport

  try {
    data = JSON.parse(content) as RawAnimationImport
  } catch (error) {
    if (error instanceof SyntaxError) return { ok: false, error: 'Invalid JSON format' }
    return { ok: false, error: 'Failed to import animation config' }
  }

  if (typeof data.animationType !== 'string' || data.animationType === '') {
    return { ok: false, error: 'Missing or invalid animation type' }
  }

  if (!VALID_ANIMATION_TYPES.has(data.animationType)) {
    return { ok: false, error: `Unknown animation type: ${data.animationType}` }
  }

  if (typeof data.parameters !== 'object' || data.parameters == null) {
    return { ok: false, error: 'Missing or invalid parameters' }
  }

  const rawParameters = data.parameters as RawAnimationParameters
  const normalized: ImportedAnimationParameters = {}

  assignImportedParameter(normalized, 'durationScale', rawParameters.durationScale, PARAMETER_RANGES.durationScale)
  assignImportedParameter(
    normalized,
    'staggerChildren',
    rawParameters.staggerChildren,
    PARAMETER_RANGES.staggerChildren,
  )
  assignImportedParameter(normalized, 'delayChildren', rawParameters.delayChildren, PARAMETER_RANGES.delayChildren)

  const spring = normalizeSpringParameters(rawParameters.spring)
  if (spring !== undefined) normalized.spring = spring

  const wobble = normalizeWobbleParameters(rawParameters.wobble)
  if (wobble !== undefined) normalized.wobble = wobble

  const orbital = normalizeOrbitalParameters(rawParameters.orbital)
  if (orbital !== undefined) normalized.orbital = orbital

  return {
    ok: true,
    config: {
      animationType: data.animationType as AnimationType,
      parameters: normalized,
    },
  }
}

/**
 * Returns whether a parameter set exactly matches one review preset.
 */
export function animationParamsMatchPreset(params: AnimationParameters, preset: RevealAnimationPreset): boolean {
  const defaults = defaultAnimationParameters[preset.type]

  return (
    params.durationScale === (preset.durationScale ?? defaults.durationScale) &&
    params.staggerChildren === (preset.staggerChildren ?? defaults.staggerChildren) &&
    params.delayChildren === (preset.delayChildren ?? defaults.delayChildren) &&
    optionalNumberRecordMatches(params.spring, defaults.spring) &&
    optionalNumberRecordMatches(params.orbital, defaults.orbital) &&
    optionalNumberRecordMatches(params.wobble, expectedWobbleParams(preset, defaults))
  )
}

function assignImportedParameter(
  target: ImportedAnimationParameters,
  key: 'delayChildren' | 'durationScale' | 'staggerChildren',
  value: unknown,
  range: Readonly<{ min: number; max: number }>,
): void {
  const bounded = boundedImportNumber(value, range)
  if (bounded !== null) target[key] = bounded
}

function normalizeSpringParameters(
  value: RawAnimationParameters['spring'],
): Partial<SpringPhysicsParameters> | undefined {
  const spring: Partial<SpringPhysicsParameters> = {}
  const stiffness = boundedImportNumber(value?.stiffness, PARAMETER_RANGES.stiffness)
  const damping = boundedImportNumber(value?.damping, PARAMETER_RANGES.damping)
  const mass = boundedImportNumber(value?.mass, PARAMETER_RANGES.mass)

  if (stiffness !== null) spring.stiffness = stiffness
  if (damping !== null) spring.damping = damping
  if (mass !== null) spring.mass = mass

  return Object.keys(spring).length > 0 ? spring : undefined
}

function normalizeWobbleParameters(value: RawAnimationParameters['wobble']): Partial<WobbleParameters> | undefined {
  const wobble: Partial<WobbleParameters> = {}
  const wobbleIntensity = boundedImportNumber(value?.wobbleIntensity, PARAMETER_RANGES.wobbleIntensity)

  if (wobbleIntensity !== null) wobble.wobbleIntensity = wobbleIntensity

  return Object.keys(wobble).length > 0 ? wobble : undefined
}

function normalizeOrbitalParameters(value: RawAnimationParameters['orbital']): Partial<OrbitalParameters> | undefined {
  const orbital: Partial<OrbitalParameters> = {}
  const orbitDistance = boundedImportNumber(value?.orbitDistance, PARAMETER_RANGES.orbitDistance)

  if (orbitDistance !== null) orbital.orbitDistance = orbitDistance

  return Object.keys(orbital).length > 0 ? orbital : undefined
}

function boundedImportNumber(value: unknown, range: Readonly<{ min: number; max: number }>): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? clampNumber(value, range.min, range.max) : null
}

function expectedWobbleParams(
  preset: RevealAnimationPreset,
  defaults: AnimationParameters,
): AnimationParameters['wobble'] {
  if (defaults.wobble === undefined && preset.wobbleIntensity === undefined) return undefined
  return {
    wobbleIntensity: preset.wobbleIntensity ?? defaults.wobble?.wobbleIntensity ?? 1,
  }
}

function optionalNumberRecordMatches(
  actual: Readonly<object> | undefined,
  expected: Readonly<object> | undefined,
): boolean {
  if (actual === undefined || expected === undefined) return actual === expected

  const actualEntries = Object.entries(actual)
  const expectedEntries = Object.entries(expected)
  return (
    actualEntries.length === expectedEntries.length &&
    expectedEntries.every(([key, value]) =>
      actualEntries.some(([actualKey, actualValue]) => actualKey === key && actualValue === value),
    )
  )
}
