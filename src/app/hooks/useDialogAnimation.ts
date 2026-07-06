/**
 * useDialogAnimation Hook
 *
 * Encapsulates the common animation setup pattern used across dialog components.
 * Combines reveal animation lookup with parameter application in a single hook.
 *
 * This eliminates the boilerplate of:
 * - Importing getRevealAnimation, useAnimationParametersActions, applyAnimationParameters
 * - Creating useMemo for animation computation
 * - Combining base animation with parameters
 *
 * @example
 * ```tsx
 * // Before (repeated in every dialog):
 * const { getParameters } = useAnimationParametersActions()
 * const animation = useMemo(() => {
 *   const baseAnimation = getRevealAnimation(animationType)
 *   const parameters = getParameters(animationType)
 *   return applyAnimationParameters(baseAnimation, parameters)
 * }, [animationType, getParameters])
 *
 * // After:
 * const animation = useDialogAnimation(animationType)
 * ```
 */

import { useMemo } from 'react'
import { getRevealAnimation, type AnimationType, type RevealAnimation } from '@/app/animations/revealAnimations'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'

/**
 * Hook that provides ready-to-use animation variants for dialog components.
 *
 * Combines the base reveal animation for the given type with any custom
 * parameters from the animation parameters store.
 *
 * @param animationType - The type of reveal animation to use (default: 'none')
 * @returns RevealAnimation object with containerVariants, layer1Variants, etc.
 *
 * @example
 * ```tsx
 * function MyDialog({ animationType = 'none' }: { animationType?: AnimationType }) {
 *   const animation = useDialogAnimation(animationType)
 *
 *   return (
 *     <LazyMotion features={domAnimation}>
 *       <m.div variants={animation.containerVariants} initial="hidden" animate="visible">
 *         <m.div variants={animation.layer1Variants}>First layer content</m.div>
 *         <m.div variants={animation.layer2Variants}>Second layer content</m.div>
 *       </m.div>
 *     </LazyMotion>
 *   )
 * }
 * ```
 */
export function useDialogAnimation(animationType: AnimationType = 'none'): RevealAnimation {
  const { getParameters } = useAnimationParametersActions()

  return useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])
}
