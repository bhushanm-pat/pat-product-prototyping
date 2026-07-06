/**
 * Hook for handling spin side effects
 *
 * Separates business logic side effects from the SlotMachine UI component.
 * This hook handles:
 * - Recording spins to all active questlines
 * - Awarding loyalty XP for wagering
 * - Recording tournament score for active tournament
 *
 * This follows the Separation of Concerns principle by moving
 * external store interactions out of the UI component.
 */

import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import { useTournamentStore } from '@/app/stores/features/useTournamentStore'
import { XP_PER_SC_WAGERED } from '@/app/config/loyalty'

export interface SpinEffectParams {
  /** Total bet amount in SC */
  totalBet: number
  /** Win amount in SC (0 if no win) */
  winAmount: number
}

/**
 * Hook that returns a callback to record spin effects.
 *
 * Usage:
 * ```tsx
 * const recordSpinEffects = createSlotSpinEffects()
 *
 * // After spin completes:
 * recordSpinEffects({ totalBet, winAmount })
 * ```
 */
export function createSlotSpinEffects(): (params: SpinEffectParams) => void {
  /**
   * Record spin effects to external stores.
   *
   * Called after each spin to:
   * 1. Update questline progress for all active questlines
   * 2. Award loyalty XP based on wager amount
   * 3. Record tournament score if in an active tournament
   */
  const recordSpinEffects = ({ totalBet, winAmount }: SpinEffectParams): void => {
    // Record spin to all active questlines
    // Snapshot keys first to avoid issues if registry changes during iteration
    const registry = useQuestlineRegistry.getState()
    const questlineIds = Array.from(registry.items.keys())
    const spinResult = { bet: totalBet, win: winAmount }
    for (const questlineId of questlineIds) {
      registry.recordSpin(questlineId, spinResult)
    }

    // Award XP for loyalty progression (1 XP per 1 SC wagered)
    const xpEarned = totalBet * XP_PER_SC_WAGERED
    useLoyaltyStore.getState().addXP(xpEarned)

    // Record tournament score if player is in an active tournament
    useTournamentStore.getState().recordSpin(totalBet, winAmount)
  }

  return recordSpinEffects
}
