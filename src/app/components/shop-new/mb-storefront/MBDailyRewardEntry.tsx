/**
 * MBDailyRewardEntry — MegaBonanza shop entry into the daily-login view.
 *
 * Replaces the shared direct-grant daily reward bar on MegaBonanza: instead
 * of crediting coins inline, it opens the full daily-login reward view
 * (`openDialog('dailyBonus')` → MegaBonanza `daily-bonus-dialog` slot). Reads
 * the shared streak state so the teaser reflects today's reward and claimed
 * status.
 */

import { m } from 'motion/react'
import { ChevronRight } from 'lucide-react'

import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import { getMegaBonanzaDailyReward } from '@/app/data/daily-login/megabonanzaDailyLogin'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

import './MBDailyRewardEntry.css'

const COIN_ICON = '/assets/images/megabonanza/daily-login/coins-hero.webp'

/**
 * Renders the MegaBonanza daily-reward teaser that opens the daily-login view.
 *
 * @returns The shop daily-reward entry row.
 */
export function MBDailyRewardEntry() {
  const { currentStreak, canClaim } = useDailyBonusData()
  const { openDialog } = useDialogActions()
  const reward = getMegaBonanzaDailyReward(currentStreak)

  const open = () => {
    openDialog('dailyBonus')
  }

  return (
    <m.button
      type='button'
      className={`mbsf-daily${canClaim ? ' mbsf-daily--ready' : ''}`}
      data-testid='mbsf-daily-entry'
      onClick={open}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 26 }}
      aria-label='Open your daily login reward'
    >
      <span className='mbsf-daily__art'>
        <img className='mbsf-daily__icon' src={COIN_ICON} alt='' aria-hidden='true' draggable={false} />
        {canClaim && <span className='mbsf-daily__dot' aria-hidden='true' />}
      </span>

      <span className='mbsf-daily__text'>
        <span className='mbsf-daily__title'>Free Daily Reward</span>
        {canClaim ? (
          <span className='mbsf-daily__sub'>
            Day {currentStreak} ready · <span className='mbsf-daily__gc'>GC {formatDailyLoginGc(reward.gc)}</span>
            {' + '}
            <span className='mbsf-daily__sc'>SC {formatDailyLoginSc(reward.sc)}</span>
          </span>
        ) : (
          <span className='mbsf-daily__sub'>Claimed today — come back tomorrow</span>
        )}
      </span>

      <span className='mbsf-daily__cta'>
        {canClaim ? 'Open' : 'View'}
        <ChevronRight size={16} aria-hidden='true' />
      </span>
    </m.button>
  )
}
