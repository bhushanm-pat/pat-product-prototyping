/**
 * JPDailyRewardEntry — Jackpota shop entry into the daily-login prize vault.
 *
 * Replaces the inline `DailyReward` grant on Jackpota: the shop row opens the
 * brand-owned `daily-bonus-dialog` slot so the modal owns display, claim, and
 * wallet grant state.
 */

import { ChevronRight } from 'lucide-react'
import { m } from 'motion/react'

import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import { getJackpotaDailyReward } from '@/app/data/daily-login/jackpotaDailyLogin'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

import './JPDailyRewardEntry.css'

const DAILY_REWARD_ICON = '/assets/images/jackpota/daily-reward.png'

function rewardText(reward: ReturnType<typeof getJackpotaDailyReward>): string {
  if ((reward.fs ?? 0) > 0) return `${String(reward.fs ?? 0)} SC Free Spins`
  return `${formatDailyLoginGc(reward.gc)} GC + ${formatDailyLoginSc(reward.sc)} Free SC`
}

/**
 * Renders the Jackpota daily reward teaser that opens the prize-vault view.
 *
 * @returns The shop daily-reward entry row.
 */
export function JPDailyRewardEntry() {
  const { currentStreak, canClaim } = useDailyBonusData()
  const { openDialog } = useDialogActions()
  const reward = getJackpotaDailyReward(currentStreak)

  const open = () => {
    openDialog('dailyBonus')
  }

  return (
    <m.button
      type='button'
      className={`jpsf-daily${canClaim ? ' jpsf-daily--ready' : ''}`}
      data-testid='jp-daily-entry'
      onClick={open}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 26 }}
      aria-label='Open your free daily prize vault'
    >
      <span className='jpsf-daily__art'>
        <img className='jpsf-daily__icon' src={DAILY_REWARD_ICON} alt='' aria-hidden='true' draggable={false} />
        {canClaim && <span className='jpsf-daily__dot' aria-hidden='true' />}
      </span>

      <span className='jpsf-daily__text'>
        <span className='jpsf-daily__title'>Free Daily Prize Vault</span>
        {canClaim ? (
          <span className='jpsf-daily__sub'>
            Day {currentStreak} ready - <span className='jpsf-daily__reward'>{rewardText(reward)}</span>
          </span>
        ) : (
          <span className='jpsf-daily__sub'>Claimed today - next vault tomorrow</span>
        )}
      </span>

      <span className='jpsf-daily__cta'>
        {canClaim ? 'Open' : 'View'}
        <ChevronRight size={16} aria-hidden='true' />
      </span>
    </m.button>
  )
}
