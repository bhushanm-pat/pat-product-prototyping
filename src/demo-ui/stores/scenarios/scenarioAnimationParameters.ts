import {
  defaultAnimationParameters,
  type AnimationParameters,
  type AnimationType,
} from '@/app/types/animationParameters'
import { isRecord } from './scenarioSnapshotGuards'

const ANIMATION_TYPES = Object.keys(defaultAnimationParameters) as AnimationType[]
const ANIMATION_TYPE_VALUES = new Set<string>(ANIMATION_TYPES)
const FALLBACK_ANIMATION_TYPE: AnimationType = 'stagger-inview'
const BASE_PARAMETER_KEYS = ['durationScale', 'staggerChildren', 'delayChildren'] as const
const SPRING_PARAMETER_KEYS = ['stiffness', 'damping', 'mass'] as const
const WOBBLE_PARAMETER_KEYS = ['wobbleIntensity'] as const
const ORBITAL_PARAMETER_KEYS = ['orbitDistance'] as const

function isOptionalFiniteNumber(value: unknown): boolean {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value))
}

function isValidNumberGroup(value: unknown, keys: readonly string[]): boolean {
  if (!isRecord(value)) return false
  return keys.every((key) => isOptionalFiniteNumber(value[key]))
}

function isValidAnimationParameters(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!BASE_PARAMETER_KEYS.every((key) => isOptionalFiniteNumber(value[key]))) return false
  if (value.spring !== undefined && !isValidNumberGroup(value.spring, SPRING_PARAMETER_KEYS)) return false
  if (value.wobble !== undefined && !isValidNumberGroup(value.wobble, WOBBLE_PARAMETER_KEYS)) return false
  if (value.orbital !== undefined && !isValidNumberGroup(value.orbital, ORBITAL_PARAMETER_KEYS)) return false

  return true
}

/** Returns a current animation type, falling back when a scenario references a removed id. */
export function normalizeAnimationType(value: unknown): AnimationType {
  return typeof value === 'string' && ANIMATION_TYPE_VALUES.has(value)
    ? (value as AnimationType)
    : FALLBACK_ANIMATION_TYPE
}

/** Returns true when a scenario animation parameter map contains only finite numeric values. */
export function isValidAnimationParametersSnapshot(value: unknown): boolean {
  if (!isRecord(value)) return false

  return Object.values(value).every(isValidAnimationParameters)
}

function finiteNumberOrDefault(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function normalizeSpringGroup(source: unknown, fallback: AnimationParameters['spring']): AnimationParameters['spring'] {
  if (!fallback) return undefined

  const sourceRecord = isRecord(source) ? source : {}
  return {
    stiffness: finiteNumberOrDefault(sourceRecord.stiffness, fallback.stiffness),
    damping: finiteNumberOrDefault(sourceRecord.damping, fallback.damping),
    mass: finiteNumberOrDefault(sourceRecord.mass, fallback.mass),
  }
}

function normalizeWobbleGroup(source: unknown, fallback: AnimationParameters['wobble']): AnimationParameters['wobble'] {
  if (!fallback) return undefined

  const sourceRecord = isRecord(source) ? source : {}
  return {
    wobbleIntensity: finiteNumberOrDefault(sourceRecord.wobbleIntensity, fallback.wobbleIntensity),
  }
}

function normalizeOrbitalGroup(
  source: unknown,
  fallback: AnimationParameters['orbital'],
): AnimationParameters['orbital'] {
  if (!fallback) return undefined

  const sourceRecord = isRecord(source) ? source : {}
  return {
    orbitDistance: finiteNumberOrDefault(sourceRecord.orbitDistance, fallback.orbitDistance),
  }
}

/** Merges imported scenario animation parameters over current defaults for legacy-safe restores. */
export function normalizeAnimationParametersSnapshot(value: unknown): Record<AnimationType, AnimationParameters> {
  const source = isRecord(value) ? value : {}
  const normalized = structuredClone(defaultAnimationParameters)

  for (const animationType of ANIMATION_TYPES) {
    const sourceParams = source[animationType]
    const fallbackParams = defaultAnimationParameters[animationType]
    if (!isRecord(sourceParams)) continue

    const nextParams: AnimationParameters = {
      durationScale: finiteNumberOrDefault(sourceParams.durationScale, fallbackParams.durationScale),
      staggerChildren: finiteNumberOrDefault(sourceParams.staggerChildren, fallbackParams.staggerChildren),
      delayChildren: finiteNumberOrDefault(sourceParams.delayChildren, fallbackParams.delayChildren),
    }
    const spring = normalizeSpringGroup(sourceParams.spring, fallbackParams.spring)
    const wobble = normalizeWobbleGroup(sourceParams.wobble, fallbackParams.wobble)
    const orbital = normalizeOrbitalGroup(sourceParams.orbital, fallbackParams.orbital)

    if (spring) nextParams.spring = spring
    if (wobble) nextParams.wobble = wobble
    if (orbital) nextParams.orbital = orbital

    normalized[animationType] = nextParams
  }

  return normalized
}
