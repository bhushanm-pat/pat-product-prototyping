/**
 * JackpotaDailyLoginRewardDialog — Jackpota daily-login reward view.
 *
 * Full-screen brand baseline for the `daily-bonus-dialog` slot. It replaces
 * the inline shop reward with a prize-vault daily login panel that uses
 * Jackpota-owned assets and the shared daily-bonus streak state machine.
 *
 * @module JackpotaDailyLoginRewardDialog
 */

import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { playAppSound } from '@/app/audio/appAudioManager'
import { useBrand } from '@/app/brands'
import type { BrandDailyBonusDialogSlotProps } from '@/app/brands/_slotTypes'
import { createCoinBurstFan } from '@/app/components/rewards/coinBurstModel'
import { useStreakShieldStripState } from '@/app/components/streak-shield/useStreakShieldStripState'
import { Modal } from '@/app/components/ui/Modal/Modal'
import { buildGameRoute } from '@/app/config/routes'
import {
  getJackpotaDailyReward,
  getJackpotaDailyView,
  type JackpotaDailyDay,
} from '@/app/data/daily-login/jackpotaDailyLogin'
import { getPlayNowGameCode } from '@/app/data/prototypes/playNowGame'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { performDailyClaim } from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'
import { usePlayerIdentityForBrand } from '@/app/stores/profile/usePlayerIdentityStore'

import {
  getJackpotaDailyLegalDomain,
  getJackpotaHeroRewardDisplay,
  getJackpotaUpcomingSectionModel,
} from './JackpotaDailyLoginRewardDialog.model'
import {
  JackpotaDailyActions,
  JackpotaDailyHeader,
  JackpotaDailyLegalFooter,
  JackpotaHeroRewardSection,
  JackpotaStreakShieldPanel,
  JackpotaUpcomingRewardsSection,
} from './JackpotaDailyLoginRewardDialog.parts'
import { JackpotaDailyStepper } from './JackpotaDailyStepper'
import './JackpotaDailyLoginRewardDialog.css'

/** Deterministic coin fan rising from the prize panel on claim. */
const BURST_COINS = createCoinBurstFan({
  count: 12,
  startAngleDeg: -155,
  angleStepDeg: 12,
  baseDistance: 58,
  distanceStep: 18,
  distanceCycle: 4,
  yOffset: 14,
  delayStep: 0.02,
})

interface ClaimSnapshot {
  day: number
  reward: JackpotaDailyDay
}

/**
 * Renders the Jackpota daily-login reward view.
 *
 * @param props - Open state and close handler from the dialog host.
 * @returns The full-screen daily-login view.
 *
 * @example
 * ```tsx
 * <JackpotaDailyLoginRewardDialog isOpen={isOpen} onClose={close} />
 * ```
 */
export function JackpotaDailyLoginRewardDialog({ isOpen, onClose }: BrandDailyBonusDialogSlotProps) {
  const { currentStreak, canClaim, hasClaimed } = useDailyBonusData()
  const brand = useBrand()
  const { nickname } = usePlayerIdentityForBrand('jackpota')
  const navigate = useNavigate()
  const brandDomain = getJackpotaDailyLegalDomain(brand.domain)
  const prefersReducedMotion = useReducedMotion()
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  const shield = useStreakShieldStripState()

  const [snapshot, setSnapshot] = useState<ClaimSnapshot | null>(null)
  const [isBursting, setIsBursting] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      clearTimeouts()
      setSnapshot(null)
      setIsBursting(false)
    }
  }, [isOpen, clearTimeouts])

  const days = useMemo(() => getJackpotaDailyView(currentStreak, hasClaimed), [currentStreak, hasClaimed])
  const displayDay = snapshot?.day ?? currentStreak
  const displayReward = snapshot?.reward ?? getJackpotaDailyReward(currentStreak)
  const isClaimedView = !canClaim
  const revealMystery = snapshot != null || hasClaimed
  const heroDisplay = useMemo(
    () => getJackpotaHeroRewardDisplay(displayReward, revealMystery, isClaimedView),
    [displayReward, revealMystery, isClaimedView],
  )
  const upcoming = useMemo(() => getJackpotaUpcomingSectionModel(days, displayDay), [days, displayDay])
  const playNowGameCode = useMemo(() => getPlayNowGameCode('jackpota'), [])

  const handleClaim = useCallback(() => {
    if (!canClaim) return
    setSnapshot({ day: currentStreak, reward: getJackpotaDailyReward(currentStreak) })
    performDailyClaim('jackpota')
    playAppSound('reward.win')
    if (!prefersReducedMotion) {
      setIsBursting(true)
      scheduleTimeout(() => {
        setIsBursting(false)
      }, 1_000)
    }
  }, [canClaim, currentStreak, prefersReducedMotion, scheduleTimeout])

  const handlePlayNow = useCallback(() => {
    if (!playNowGameCode) return
    onClose()
    void navigate(buildGameRoute(playNowGameCode, 'jackpota'))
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
      backdropClassName='jpdl__backdrop'
      closeButtonClassName='jpdl__close'
    >
      <Modal.Content className='jpdl' data-testid='jp-daily-login'>
        <JackpotaDailyHeader nickname={nickname} displayDay={displayDay} />

        <JackpotaDailyStepper days={days} />

        <JackpotaStreakShieldPanel displayDay={displayDay} isDayClaimed={isClaimedView} shield={shield} />

        <JackpotaHeroRewardSection
          display={heroDisplay}
          isBonus={displayReward.isBonus === true}
          isBursting={isBursting}
          burstCoins={BURST_COINS}
        />

        <JackpotaUpcomingRewardsSection upcoming={upcoming} />

        <JackpotaDailyActions
          canClaim={canClaim}
          canPlayNow={Boolean(playNowGameCode)}
          onClaim={handleClaim}
          onPlayNow={handlePlayNow}
          onClose={onClose}
        />

        <JackpotaDailyLegalFooter brandDomain={brandDomain} />
      </Modal.Content>
    </Modal>
  )
}

export default JackpotaDailyLoginRewardDialog
