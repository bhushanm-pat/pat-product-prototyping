/**
 * Firework Store
 *
 * Manages state for the fireworks celebration animation.
 * Includes configuration options for particle type, count, spread, and timing.
 *
 * @example
 * ```tsx
 * import { useFireworkActions, useFireworkConfig, useFireworkData } from '@/app/stores/features/useFireworkStore'
 *
 * const { isActive } = useFireworkData()
 * const config = useFireworkConfig()
 * const { trigger, dismiss, updateConfig } = useFireworkActions()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

/** Particle rendering type */
export type ParticleType = 'dots' | 'images'

/** Configuration for firework animation */
export interface FireworkConfig {
  /** Type of particles to render */
  particleType: ParticleType
  /** Number of firework bursts */
  burstCount: number
  /** Number of particles per burst */
  particlesPerBurst: number
  /** Horizontal spread in pixels */
  spreadWidth: number
  /** Vertical spread in pixels */
  spreadHeight: number
  /** Animation duration in seconds */
  duration: number
  /** Gravity fall distance in pixels */
  gravityDistance: number
  /** Image URLs for image particle type */
  particleImages: string[]
}

interface FireworkState {
  /** Whether the firework animation is currently active */
  isActive: boolean
  /** Counter that increments on each trigger to force particle regeneration */
  triggerCount: number
  /** Persistent animation configuration (edited via the demo-ui editor) */
  config: FireworkConfig
  /**
   * Config snapshot the current/last burst renders with.
   * Captured at trigger time as `{ ...config, ...overrides }` so per-trigger
   * overrides never mutate the persistent `config`.
   */
  activeConfig: FireworkConfig
}

interface FireworkActions {
  /**
   * Trigger the firework animation.
   *
   * @param overrides - Optional per-burst config overrides applied on top of the
   *   persistent config for this trigger only. The persistent `config` is left
   *   untouched, so editor settings and other callers' presets are never leaked.
   */
  trigger: (overrides?: Partial<FireworkConfig>) => void
  /** Dismiss the firework animation */
  dismiss: () => void
  /** Update persistent configuration (used by the demo-ui editor) */
  updateConfig: <K extends keyof FireworkConfig>(key: K, value: FireworkConfig[K]) => void
  /** Reset configuration to defaults */
  resetConfig: () => void
}

type FireworkStore = FireworkState & FireworkActions

/* -----------------------------------------------------------------------------
 * Default Configuration
 * -------------------------------------------------------------------------- */

const DEFAULT_CONFIG: FireworkConfig = {
  particleType: 'dots',
  burstCount: 4,
  particlesPerBurst: 50,
  spreadWidth: 200,
  spreadHeight: 280,
  duration: 1,
  gravityDistance: 200,
  particleImages: [
    '/assets/images/particles/particle-gold-1.webp',
    '/assets/images/particles/particle-gold-2.webp',
    '/assets/images/particles/particle-gold-3.webp',
  ],
}

/* -----------------------------------------------------------------------------
 * Sanitization
 *
 * Clamp/validate config values at the write boundary so the store never holds
 * out-of-range numbers, invalid particle types, or empty image pools.
 * -------------------------------------------------------------------------- */

const FIREWORK_NUMBER_RANGES = {
  burstCount: { min: 1, max: 8, step: 1 },
  duration: { min: 0.5, max: 2, step: 0.1 },
  gravityDistance: { min: 100, max: 400, step: 10 },
  particlesPerBurst: { min: 10, max: 100, step: 5 },
  spreadHeight: { min: 100, max: 400, step: 10 },
  spreadWidth: { min: 100, max: 400, step: 10 },
} as const

type FireworkNumberKey = keyof typeof FIREWORK_NUMBER_RANGES

function decimalPlaces(step: number): number {
  if (!Number.isFinite(step) || step <= 0 || Number.isInteger(step)) return 0
  const [, decimalPart = ''] = step.toString().split('.')
  return decimalPart.length
}

/** Snap a number to the range's step relative to its min, then clamp to [min, max]. */
function snapToRange(value: number, key: FireworkNumberKey): number {
  const { min, max, step } = FIREWORK_NUMBER_RANGES[key]
  const snapped = min + Math.round((value - min) / step) * step
  const precision = decimalPlaces(step)
  return Math.min(max, Math.max(min, Number(snapped.toFixed(precision))))
}

function sanitizeFireworkNumber(value: unknown, key: FireworkNumberKey): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_CONFIG[key]
  return snapToRange(value, key)
}

function sanitizeParticleType(value: unknown): ParticleType {
  return value === 'images' ? 'images' : 'dots'
}

function isNonEmptyStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string' && item.length > 0)
}

function sanitizeParticleImages(value: unknown): string[] {
  return isNonEmptyStringArray(value) ? value : DEFAULT_CONFIG.particleImages
}

function sanitizeFireworkValue<K extends keyof FireworkConfig>(key: K, value: FireworkConfig[K]): FireworkConfig[K] {
  if (key === 'particleType') return sanitizeParticleType(value) as FireworkConfig[K]
  if (key === 'particleImages') return sanitizeParticleImages(value) as FireworkConfig[K]
  return sanitizeFireworkNumber(value, key) as FireworkConfig[K]
}

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the use Firework Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useFireworkStore = create<FireworkStore>((set, get) => ({
  // State
  isActive: false,
  triggerCount: 0,
  config: { ...DEFAULT_CONFIG },
  activeConfig: { ...DEFAULT_CONFIG },

  // Actions
  trigger: (overrides) => {
    const { config, triggerCount } = get()
    set({
      isActive: true,
      triggerCount: triggerCount + 1,
      // Snapshot the merged config for this burst only; never mutate `config`.
      activeConfig: overrides ? { ...config, ...overrides } : { ...config },
    })
  },

  dismiss: () => {
    set({ isActive: false })
  },

  updateConfig: (key, value) => {
    set((state) => ({
      config: { ...state.config, [key]: sanitizeFireworkValue(key, value) },
    }))
  },

  resetConfig: () => {
    set({ config: { ...DEFAULT_CONFIG } })
  },
}))

/* -----------------------------------------------------------------------------
 * Selectors with useShallow
 * -------------------------------------------------------------------------- */

/**
 * Hook: Get firework activation state (re-renders on change)
 */
export function useFireworkData() {
  return useFireworkStore(
    useShallow((state) => ({
      isActive: state.isActive,
      triggerCount: state.triggerCount,
    })),
  )
}

/**
 * Hook: Get persistent firework configuration (re-renders on config change).
 *
 * Used by the demo-ui editor to drive its sliders. The rendered burst reads
 * {@link useFireworkActiveConfig} instead, so per-trigger overrides do not show
 * up here.
 */
export function useFireworkConfig() {
  return useFireworkStore((state) => state.config)
}

/**
 * Hook: Get the config the current/last burst renders with (re-renders on change).
 *
 * This reflects the merge of persistent config and any per-trigger overrides
 * captured at trigger time. Burst renderers should consume this, not
 * {@link useFireworkConfig}.
 */
export function useFireworkActiveConfig() {
  return useFireworkStore((state) => state.activeConfig)
}

/**
 * Hook: Get firework actions (never re-renders)
 */
export function useFireworkActions() {
  return useFireworkStore(
    useShallow((state) => ({
      trigger: state.trigger,
      dismiss: state.dismiss,
      updateConfig: state.updateConfig,
      resetConfig: state.resetConfig,
    })),
  )
}

/** Export default config for reference */
export { DEFAULT_CONFIG as FIREWORK_DEFAULT_CONFIG }
