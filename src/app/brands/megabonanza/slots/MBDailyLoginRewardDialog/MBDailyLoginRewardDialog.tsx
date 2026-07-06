/**
 * MBDailyLoginRewardDialog — MegaBonanza daily-login reward view.
 *
 * Full-screen brand baseline for the `daily-bonus-dialog` slot. Replaces the
 * shared 7-day grid on MegaBonanza with the streak-stepper + hero + coming-up
 * + claim layout from `docs/plans/daily-login-rewards.png`. The streak-shield
 * protection band is integrated under the streak nudge. Claiming routes
 * through `performDailyClaim('megabonanza')`, which pays the day's GC + Free
 * SC and advances the shared streak state machine.
 *
 * @module MBDailyLoginRewardDialog
 */

import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { playAppSound } from '@/app/audio/appAudioManager'
import { useBrand } from '@/app/brands'
import type { BrandDailyBonusDialogSlotProps } from '@/app/brands/_slotTypes'
import { createCoinBurstFan } from '@/app/components/rewards/coinBurstModel'
import { Modal } from '@/app/components/ui/Modal/Modal'
import { buildGameRoute } from '@/app/config/routes'
import {
  getMegaBonanzaDailyReward,
  getMegaBonanzaDailyView,
  MEGABONANZA_DAILY_PLAYER_NAME,
  type MegaBonanzaDailyDay,
} from '@/app/data/daily-login/megabonanzaDailyLogin'
import { getPlayNowGameCode } from '@/app/data/prototypes/playNowGame'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { performDailyClaim } from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

import {
  getMBDailyHeroRewardDisplay,
  getMBDailyLegalDomain,
  getMBDailyUpcomingSectionModel,
} from './MBDailyLoginRewardDialog.model'
import {
  MBDailyActions,
  MBDailyHeader,
  MBDailyHeroRewardSection,
  MBDailyLegalFooter,
  MBDailyNudgeShield,
  MBDailyUpcomingRewardsSection,
} from './MBDailyLoginRewardDialog.parts'
import { MBDailyStepper } from './MBDailyStepper'
import './MBDailyLoginRewardDialog.css'

/** Deterministic coin-burst fan rising from the hero on claim. */
const BURST_COINS = createCoinBurstFan({
  count: 14,
  startAngleDeg: -150,
  angleStepDeg: 9,
  baseDistance: 70,
  distanceStep: 22,
  distanceCycle: 4,
  yOffset: 18,
  delayStep: 0.018,
})

interface ClaimSnapshot {
  day: number
  reward: MegaBonanzaDailyDay
}

/**
 * Renders the MegaBonanza daily-login reward view.
 *
 * @param props - Open state and close handler from the dialog host.
 * @returns The full-screen daily-login view.
 *
 * @example
 * ```tsx
 * <MBDailyLoginRewardDialog isOpen={isOpen} onClose={close} />
 * ```
 */
export function MBDailyLoginRewardDialog({ isOpen, onClose }: BrandDailyBonusDialogSlotProps) {
  const { currentStreak, canClaim, hasClaimed } = useDailyBonusData()
  const brand = useBrand()
  const navigate = useNavigate()
  const brandDomain = getMBDailyLegalDomain(brand.domain)
  const prefersReducedMotion = useReducedMotion()
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()

  const [snapshot, setSnapshot] = useState<ClaimSnapshot | null>(null)
  const [isBursting, setIsBursting] = useState(false)

  // Fresh state whenever the view is closed.
  useEffect(() => {
    if (!isOpen) {
      clearTimeouts()
      setSnapshot(null)
      setIsBursting(false)
    }
  }, [isOpen, clearTimeouts])

  const days = useMemo(() => getMegaBonanzaDailyView(currentStreak, hasClaimed), [currentStreak, hasClaimed])

  const displayDay = snapshot?.day ?? currentStreak
  const displayReward = snapshot?.reward ?? getMegaBonanzaDailyReward(currentStreak)
  const isClaimedView = !canClaim
  const revealMystery = snapshot != null || hasClaimed
  const heroDisplay = useMemo(
    () => getMBDailyHeroRewardDisplay(displayReward, revealMystery, isClaimedView),
    [displayReward, revealMystery, isClaimedView],
  )
  const upcoming = useMemo(() => getMBDailyUpcomingSectionModel(days, displayDay), [days, displayDay])
  const playNowGameCode = useMemo(() => getPlayNowGameCode('megabonanza'), [])

  const handleClaim = useCallback(() => {
    if (!canClaim) return
    setSnapshot({ day: currentStreak, reward: getMegaBonanzaDailyReward(currentStreak) })
    performDailyClaim('megabonanza')
    playAppSound('reward.win')
    if (!prefersReducedMotion) {
      setIsBursting(true)
      scheduleTimeout(() => {
        setIsBursting(false)
      }, 1100)
    }
  }, [canClaim, currentStreak, prefersReducedMotion, scheduleTimeout])

  const handlePlayNow = useCallback(() => {
    if (!playNowGameCode) return
    onClose()
    void navigate(buildGameRoute(playNowGameCode, 'megabonanza'))
  }, [navigate, onClose, playNowGameCode])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton
      closeOnBackdropClick={false}
      closeOnEscape
      opaqueBackdrop
      backdropClassName='mbdl__backdrop'
      closeButtonClassName='mbdl__close'
    >
      <Modal.Content className='mbdl' data-testid='mb-daily-login'>
        <MBDailyHeader
          playerName={MEGABONANZA_DAILY_PLAYER_NAME}
          displayDay={displayDay}
          isClaimedView={isClaimedView}
        />

        <MBDailyStepper days={days} />

        <MBDailyNudgeShield nudgeText={upcoming.nudgeText} />

        <MBDailyHeroRewardSection
          display={heroDisplay}
          isBonus={displayReward.isBonus === true}
          isBursting={isBursting}
          burstCoins={BURST_COINS}
        />

        <MBDailyUpcomingRewardsSection upcoming={upcoming} />

        <MBDailyActions
          canClaim={canClaim}
          canPlayNow={Boolean(playNowGameCode)}
          onClaim={handleClaim}
          onPlayNow={handlePlayNow}
          onClose={onClose}
        />

        <MBDailyLegalFooter brandDomain={brandDomain} />
      </Modal.Content>
    </Modal>
  )
}

export default MBDailyLoginRewardDialog
