/**
 * useStreakShieldStripState — the streak-shield strip's shared state machine.
 *
 * One behavior contract for every renderer (shared strip, brand-owned daily
 * dialogs): state precedence save > post-claim confirm (4s swap) >
 * week-complete > armed > forging, with the one-time "Streak reset." prefix,
 * the Free Spins follow-up CTA, and the forging pips. Renderers own markup
 * and styling only.
 */

import { useEffect, useState } from 'react'
import { useBrandId } from '@/app/brands'
import { FORGE_TARGET, isStreakShieldSupported } from '@/app/data/prototypes/streakShield'
import { useStreakShieldActions, useStreakShieldData } from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useFreeSpinsData } from '@/app/stores/offers/useFreeSpinsStore'
import { formatCompact } from '@/app/utils/formatUtils'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

const CONFIRM_SWAP_MS = 4_000

export type StreakShieldStripState = 'save' | 'confirm' | 'week-complete' | 'armed' | 'forging'

export interface StreakShieldStripView {
  /** False on brands without the shield — renderers fail closed. */
  supported: boolean
  /** Resolved display state (precedence already applied). */
  state: StreakShieldStripState
  /** Main status line copy for the resolved state. */
  statusText: string
  /** Subtitle copy (ignored by renderers while `dailyFsPending`). */
  subtitleText: string
  /** One-time "Streak reset." prefix is active. */
  resetPrefix: boolean
  /** A Free Spins grant is waiting on a game choice — render the CTA. */
  dailyFsPending: boolean
  /** Forge progress out of FORGE_TARGET (pips). */
  forgeProgress: number
  /** Pips render only while forging. */
  pipsVisible: boolean
  /** Routes the daily dialog to the Free Spins chooser. */
  openFreeSpins: () => void
}

function confirmText(grant: { type: 'GC' | 'SC' | 'FS'; amount: number; position: number }): string {
  if (grant.type === 'GC') return `Day ${String(grant.position)} reward added: ${formatCompact(grant.amount)} GC`
  if (grant.type === 'SC') return `Day ${String(grant.position)} reward added: ${grant.amount.toFixed(2)} Free SC`
  return `${String(grant.amount)} Free Spins added`
}

function resolveState(args: {
  saving: boolean
  confirmVisible: boolean
  weekComplete: boolean
  shieldArmed: boolean
}): StreakShieldStripState {
  if (args.saving) return 'save'
  if (args.confirmVisible) return 'confirm'
  if (args.weekComplete) return 'week-complete'
  if (args.shieldArmed) return 'armed'
  return 'forging'
}

function resolveStatusText(args: {
  state: StreakShieldStripState
  savePending: number | null
  lastGrant: { type: 'GC' | 'SC' | 'FS'; amount: number; position: number } | null
  streakPosition: number
  forgeProgress: number
}): string {
  if (args.state === 'save') return `Your shield held your streak — day ${String(args.savePending)} is ready`
  if (args.state === 'confirm' && args.lastGrant) return confirmText(args.lastGrant)
  if (args.state === 'week-complete') return 'Week complete — back tomorrow'
  if (args.state === 'armed') {
    // Loss-aversion concretization: name the streak the shield protects.
    const claimedDays = args.streakPosition - 1
    return claimedDays >= 1
      ? `Shield armed — protecting your ${String(claimedDays)}-day streak`
      : 'Shield armed — covers one missed day'
  }
  return `Shield forging · ${String(args.forgeProgress)}/${String(FORGE_TARGET)}`
}

function resolveSubtitleText(args: {
  saving: boolean
  weekComplete: boolean
  shieldArmed: boolean
  resetPrefix: boolean
}): string {
  if (args.saving) return 'Shield spent — claim today to keep going.'
  if (args.weekComplete) return 'New week starts tomorrow.'
  if (args.shieldArmed) return 'Miss a day and the shield is spent — your streak stays.'
  if (args.resetPrefix) return 'Start a new shield today.'
  return 'Claim 3 days in a row — covers 1 missed day'
}

/**
 * Provides the shared streak-shield strip view state for any renderer.
 *
 * @returns Resolved state, copy, and routing for the shield band.
 * @example
 * const shield = useStreakShieldStripState()
 * if (!shield.supported) return null
 */
export function useStreakShieldStripState(): StreakShieldStripView {
  const brandId = useBrandId()
  const supported = isStreakShieldSupported(brandId)
  const { streakPosition, forgeProgress, shieldArmed, savePending, resetPrefix, weekComplete, lastGrant } =
    useStreakShieldData()
  const { clearResetPrefix } = useStreakShieldActions()
  const { openDialog, closeDialog } = useDialogActions()
  const { currentOffer } = useFreeSpinsData()

  const [confirmVisible, setConfirmVisible] = useState(false)
  const { clearTimeouts: clearConfirmTimer, scheduleTimeout: scheduleConfirmTimer } = useTimeoutRegistry()

  // The 4s confirm swap: track the latest grant, then hand the line back.
  useEffect(() => {
    if (!lastGrant) return
    setConfirmVisible(true)
    clearConfirmTimer()
    scheduleConfirmTimer(() => {
      setConfirmVisible(false)
    }, CONFIRM_SWAP_MS)
    return () => {
      clearConfirmTimer()
    }
  }, [lastGrant, clearConfirmTimer, scheduleConfirmTimer])

  // "Streak reset." prefix clears when the host dialog closes (hook unmounts).
  useEffect(() => {
    return () => {
      if (resetPrefix) clearResetPrefix()
    }
  }, [resetPrefix, clearResetPrefix])

  const saving = savePending !== null
  const dailyFsPending = lastGrant?.type === 'FS' && currentOffer !== null
  const state = resolveState({ saving, confirmVisible, weekComplete, shieldArmed })

  return {
    supported,
    state,
    statusText: resolveStatusText({ state, savePending, lastGrant, streakPosition, forgeProgress }),
    subtitleText: resolveSubtitleText({ saving, weekComplete, shieldArmed, resetPrefix }),
    resetPrefix,
    dailyFsPending,
    forgeProgress,
    pipsVisible: !saving && !shieldArmed && !weekComplete,
    openFreeSpins: () => {
      closeDialog('dailyBonus')
      openDialog('freeSpins')
    },
  }
}

export { FORGE_TARGET }
