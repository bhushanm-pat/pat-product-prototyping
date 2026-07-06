/**
 * DailyBonusDialogSlot — default `daily-bonus-dialog` brand baseline.
 *
 * Self-sources the daily-bonus streak state and renders the shared
 * `DailyBonusDialog` (7-day grid + streak-shield strip). Used by every brand
 * except brands that register their own daily-login views for this slot.
 *
 * @module DailyBonusDialogSlot
 */

import { useMemo } from 'react'

import { useBrand } from '@/app/brands'
import type { BrandDailyBonusDialogSlotProps } from '@/app/brands/_slotTypes'
import { DailyBonusDialog } from '@/app/components/dialogs/DailyBonusDialog/DailyBonusDialog'
import { getDailyRewards } from '@/app/data/dailyBonusData'
import { performDailyClaim } from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

/**
 * Renders the shared daily-bonus dialog for non-MegaBonanza brands.
 *
 * @param props - Open state and close handler from the dialog host.
 * @returns The shared daily reward dialog bound to live streak state.
 *
 * @example
 * ```tsx
 * <DailyBonusDialogSlot isOpen={isOpen} onClose={close} />
 * ```
 */
export function DailyBonusDialogSlot({ isOpen, onClose }: BrandDailyBonusDialogSlotProps) {
  const brand = useBrand()
  const { currentStreak, canClaim, hasClaimed } = useDailyBonusData()
  const rewards = useMemo(() => getDailyRewards(currentStreak, hasClaimed), [currentStreak, hasClaimed])

  return (
    <DailyBonusDialog
      isOpen={isOpen}
      onClose={onClose}
      currentStreak={currentStreak}
      rewards={rewards}
      canClaim={canClaim}
      onClaim={() => {
        performDailyClaim(brand.id)
      }}
    />
  )
}

export default DailyBonusDialogSlot
