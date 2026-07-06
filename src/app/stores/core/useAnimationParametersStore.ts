import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { AnimationType } from '@/app/animations/revealAnimations'
import { AnimationParameters, defaultAnimationParameters } from '@/app/types/animationParameters'

/**
 * Animation parameters state
 */
interface AnimationParametersState {
  /** Map of animation type to its parameters */
  parametersMap: Record<AnimationType, AnimationParameters>
}

/**
 * Animation parameters actions
 */
interface AnimationParametersActions {
  /** Get parameters for a specific animation type */
  getParameters: (animationType: AnimationType) => AnimationParameters
  /** Update a specific parameter for an animation type */
  updateParameter: <K extends keyof AnimationParameters>(
    animationType: AnimationType,
    key: K,
    value: AnimationParameters[K],
  ) => void
  /** Update a spring parameter for an animation type */
  updateSpringParameter: (animationType: AnimationType, key: 'stiffness' | 'damping' | 'mass', value: number) => void
  /** Update a wobble parameter for an animation type */
  updateWobbleParameter: (animationType: AnimationType, key: 'wobbleIntensity', value: number) => void
  /** Update an orbital parameter for an animation type */
  updateOrbitalParameter: (animationType: AnimationType, key: 'orbitDistance', value: number) => void
  /** Reset all parameters for a specific animation type to defaults */
  resetToDefaults: (animationType: AnimationType) => void
  /** Get all parameters for all animation types (for export) */
  getAllParameters: () => Record<AnimationType, AnimationParameters>
  /** Set all parameters for all animation types (for import) */
  setAllParameters: (params: Record<AnimationType, AnimationParameters>) => void
}

/**
 * Animation Parameters Store - manages animation configuration for all animation types.
 *
 * Replaces AnimationParametersContext with Zustand for better performance
 * through useShallow selectors and simpler API.
 *
 * @example
 * ```tsx
 * // Get parameters for an animation type
 * const params = useAnimationParametersStore.getState().getParameters('spring-physics')
 *
 * // Update a parameter
 * const updateParameter = useAnimationParametersStore((state) => state.updateParameter)
 * updateParameter('spring-physics', 'durationScale', 1.5)
 *
 * // Use the convenience hook
 * const { getParameters, updateParameter } = useAnimationParametersActions()
 * ```
 */
export const useAnimationParametersStore = create<AnimationParametersState & AnimationParametersActions>(
  (set, get) => ({
    // Initialize with deep copy of defaults
    parametersMap: structuredClone(defaultAnimationParameters),

    getParameters: (animationType: AnimationType): AnimationParameters => {
      return get().parametersMap[animationType]
    },

    updateParameter: <K extends keyof AnimationParameters>(
      animationType: AnimationType,
      key: K,
      value: AnimationParameters[K],
    ) => {
      set((state) => ({
        parametersMap: {
          ...state.parametersMap,
          [animationType]: {
            ...state.parametersMap[animationType],
            [key]: value,
          },
        },
      }))
    },

    updateSpringParameter: (animationType: AnimationType, key: 'stiffness' | 'damping' | 'mass', value: number) => {
      set((state) => ({
        parametersMap: {
          ...state.parametersMap,
          [animationType]: {
            ...state.parametersMap[animationType],
            spring: {
              ...(state.parametersMap[animationType].spring || { stiffness: 200, damping: 15, mass: 1.0 }),
              [key]: value,
            },
          },
        },
      }))
    },

    updateWobbleParameter: (animationType: AnimationType, key: 'wobbleIntensity', value: number) => {
      set((state) => ({
        parametersMap: {
          ...state.parametersMap,
          [animationType]: {
            ...state.parametersMap[animationType],
            wobble: {
              ...(state.parametersMap[animationType].wobble || { wobbleIntensity: 1.0 }),
              [key]: value,
            },
          },
        },
      }))
    },

    updateOrbitalParameter: (animationType: AnimationType, key: 'orbitDistance', value: number) => {
      set((state) => ({
        parametersMap: {
          ...state.parametersMap,
          [animationType]: {
            ...state.parametersMap[animationType],
            orbital: {
              ...(state.parametersMap[animationType].orbital || { orbitDistance: 100 }),
              [key]: value,
            },
          },
        },
      }))
    },

    resetToDefaults: (animationType: AnimationType) => {
      set((state) => ({
        parametersMap: {
          ...state.parametersMap,
          [animationType]: structuredClone(defaultAnimationParameters[animationType]),
        },
      }))
    },

    getAllParameters: (): Record<AnimationType, AnimationParameters> => {
      return get().parametersMap
    },

    setAllParameters: (params: Record<AnimationType, AnimationParameters>) => {
      set({ parametersMap: params })
    },
  }),
)

// ============================================
// Pre-composed selectors with useShallow
// ============================================

/**
 * Hook to get all animation parameters actions with shallow comparison.
 * This hook matches the API of the old useAnimationParameters context hook.
 *
 * @returns Object containing all parameter manipulation functions
 *
 * @example
 * ```tsx
 * const {
 *   getParameters,
 *   updateParameter,
 *   updateSpringParameter,
 *   resetToDefaults,
 * } = useAnimationParametersActions()
 *
 * const params = getParameters('spring-physics')
 * updateParameter('spring-physics', 'durationScale', 1.5)
 * ```
 */
export const useAnimationParametersActions = () =>
  useAnimationParametersStore(
    useShallow((state) => ({
      getParameters: state.getParameters,
      updateParameter: state.updateParameter,
      updateSpringParameter: state.updateSpringParameter,
      updateWobbleParameter: state.updateWobbleParameter,
      updateOrbitalParameter: state.updateOrbitalParameter,
      resetToDefaults: state.resetToDefaults,
      getAllParameters: state.getAllParameters,
      setAllParameters: state.setAllParameters,
    })),
  )

/**
 * Hook to get parameters for a specific animation type.
 * Re-renders only when the specific animation type's parameters change.
 *
 * @param animationType - The animation type to get parameters for
 * @returns The animation parameters for the specified type
 *
 * @example
 * ```tsx
 * const springParams = useAnimationTypeParameters('spring-physics')
 * console.log(springParams.durationScale)
 * ```
 */
export const useAnimationTypeParameters = (animationType: AnimationType): AnimationParameters =>
  useAnimationParametersStore((state) => state.parametersMap[animationType])
