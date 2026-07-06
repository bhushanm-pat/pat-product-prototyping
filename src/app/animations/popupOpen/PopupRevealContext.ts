/**
 * Reveal gate for popup content.
 *
 * When a popup plays an open animation, its reveal animation must wait until
 * the configured `contentRevealAt` point of the flight. The Modal provides
 * this context; dialogs gate their reveal containers on it:
 *
 * ```tsx
 * const revealed = usePopupContentRevealed()
 * const variants = usePopupRevealVariants(animation.containerVariants)
 * <m.div variants={variants} initial='hidden' animate={revealed ? 'visible' : 'hidden'}>
 * ```
 *
 * Outside an animating Modal the context defaults to revealed (not gate
 * driven), so gated dialogs reveal immediately — existing behavior unchanged.
 */

import type { TargetAndTransition, Variants } from 'motion/react'
import { createContext, use, useMemo } from 'react'

/** Reveal gate state provided by the popup open animation. */
export interface PopupRevealGate {
  /** Whether reveal animations may start. */
  revealed: boolean
  /** True when a popup open animation is driving the reveal timing. */
  gateDriven: boolean
}

const DEFAULT_GATE: PopupRevealGate = { revealed: true, gateDriven: false }

export const PopupRevealContext = createContext<PopupRevealGate>(DEFAULT_GATE)

/**
 * Returns whether the hosting popup has reached its content-reveal point.
 *
 * @returns `true` when reveal animations may start (always `true` outside an animating popup)
 */
export function usePopupContentRevealed(): boolean {
  return use(PopupRevealContext).revealed
}

/**
 * Adapts reveal container variants to the popup open gate: when the gate
 * drives the reveal timing, the configured reveal point IS the delay, so the
 * variants' own `delayChildren` lead-in is stripped — otherwise the reveal
 * would visibly start later than the configured point. Outside an animating
 * popup the variants pass through untouched.
 *
 * @param variants - Reveal container variants (with a 'visible' transition)
 * @returns Variants with `delayChildren` zeroed while gate driven
 */
export function usePopupRevealVariants(variants: Variants | undefined): Variants | undefined {
  const { gateDriven } = use(PopupRevealContext)

  return useMemo(() => {
    if (!gateDriven || !variants) return variants
    const visible = variants.visible
    if (!visible || typeof visible !== 'object' || Array.isArray(visible)) return variants
    const transition: TargetAndTransition['transition'] = visible.transition
    if (!transition || transition.delayChildren === undefined) return variants
    return {
      ...variants,
      visible: { ...visible, transition: { ...transition, delayChildren: 0 } },
    }
  }, [variants, gateDriven])
}
