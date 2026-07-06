/**
 * DailyBonusDialog Component
 *
 * 28-day daily reward journey matching production DailyLoginRewardDialog.
 *
 * Features:
 * - Progress bar showing milestones at 0, 7, 14, 21, 28 days
 * - Grid of RewardItem components (3 per row, last item spans full width)
 * - Card states: CLAIMED (grayscale + centered Done label), ACTIVE (green styling), LOCKED, TIMER
 * - GREEN (--color-primary-green) accent for active items and SC currency
 * - "Tap to Collect" text when there's an active bonus
 * - Terms links at bottom
 *
 * Based on production: patrianna-ui-features/packages/daily-login-reward
 */

import { useCallback, useMemo } from 'react'
import { useBrand } from '@/app/brands'
import { StreakShieldStrip } from '@/app/components/streak-shield'
import { Modal } from '@/app/components/ui'
import {
  getDailyBonusBrandDomain,
  getDailyRewardLayout,
  hasClaimableDailyReward,
  type DailyReward,
} from './DailyBonusDialog.model'
import {
  DailyBonusActiveHint,
  DailyBonusDialogTitle,
  DailyBonusLegalFooter,
  DailyBonusProgressBar,
  DailyBonusRewardsGrid,
} from './DailyBonusDialog.parts'

export type { DailyReward, DailyRewardStatus } from './DailyBonusDialog.model'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface DailyBonusDialogProps {
  isOpen: boolean
  onClose: () => void
  currentStreak: number
  rewards: DailyReward[]
  onClaim: () => void
  canClaim: boolean
}

/* -----------------------------------------------------------------------------
 * Main Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Daily Bonus Dialog mock UI surface.
 *
 * @param props - Open state, reward journey data, claim state, and handlers.
 * @returns JSX for the mock mobile casino experience.
 */
export const DailyBonusDialog = ({
  isOpen,
  onClose,
  currentStreak,
  rewards,
  onClaim,
  canClaim,
}: DailyBonusDialogProps) => {
  const brand = useBrand()
  const brandDomain = getDailyBonusBrandDomain(brand.domain)
  const handleClaim = useCallback(() => {
    if (!canClaim) return
    onClaim()
  }, [canClaim, onClaim])

  const { regularRewards, finalReward, rewardRows } = useMemo(() => getDailyRewardLayout(rewards), [rewards])
  const hasActiveBonus = useMemo(() => hasClaimableDailyReward(rewards, canClaim), [rewards, canClaim])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={true}
      closeOnBackdropClick={true}
      opaqueBackdrop
    >
      <Modal.Content className='px-3 pt-10 pb-4'>
        {/* Title */}
        <Modal.Header className='mb-4'>
          <DailyBonusDialogTitle />
        </Modal.Header>

        {/* Progress bar (28-day journey with weekly milestones) */}
        <DailyBonusProgressBar currentStreak={currentStreak} totalDays={rewards.length} />

        {/* Streak Shield strip (prototype; renders only on supported brands) */}
        <StreakShieldStrip />

        {/* Rewards grid */}
        <DailyBonusRewardsGrid
          rewardRows={rewardRows}
          finalReward={finalReward}
          regularRewardCount={regularRewards.length}
          onClaim={handleClaim}
          canClaim={canClaim}
        />

        {/* Tap to collect hint - green like production */}
        {hasActiveBonus && <DailyBonusActiveHint />}

        {/* Terms footer */}
        <DailyBonusLegalFooter brandDomain={brandDomain} />
      </Modal.Content>
    </Modal>
  )
}

export default DailyBonusDialog
