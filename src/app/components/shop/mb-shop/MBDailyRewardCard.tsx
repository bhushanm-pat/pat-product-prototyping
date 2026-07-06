/**
 * MBDailyRewardCard — Daily reward card for MB shop special offers section
 *
 * Production structure (native/megabonanza-app/src/components/SpecialShopTile/DailyReward.tsx):
 * - Tag: "Daily" / "Reward" (yellow bg + red title)
 * - Image: free_coins.png
 * - Title: "Free rewards" (rewards highlighted in white)
 * - Button: "Claim Now" when available, countdown when not, "Claimed ✓" when done
 * - Footer: "Free coins once a day"
 * - Tapping opens DailyRewardModal
 *
 * @see native/megabonanza-app/src/components/SpecialShopTile/DailyReward.tsx
 */

import { m } from 'motion/react'
import { memo } from 'react'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

const REWARD_IMG = '/assets/images/megabonanza/shop/coin_large.webp'

/**
 * Daily reward card in the MB shop special offers carousel.
 * Connected to the daily bonus store for claim state + opens the DailyBonusDialog.
 */
function MBDailyRewardCardComponent() {
  const { canClaim, hasClaimed } = useDailyBonusData()
  const { openDialog } = useDialogActions()

  const handleClick = () => {
    openDialog('dailyBonus')
  }

  const buttonLabel = hasClaimed ? 'Claimed ✓' : canClaim ? 'Claim Now' : 'Available in 23:41:12'

  return (
    <m.article
      className='mb-special-card mb-special-card--daily'
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* Tag — production: Daily/Reward split with yellow bg + red text */}
      <div className='mb-daily-card__tag'>
        <span className='mb-daily-card__tag-title'>Daily</span>
        <span className='mb-daily-card__tag-subtitle'>Reward</span>
      </div>

      {/* Dark card body */}
      <div className='mb-special-card__body'>
        {/* Coin image */}
        <figure className='mb-special-card__coin-figure'>
          <img src={REWARD_IMG} alt='' className='mb-special-card__coin-img' aria-hidden='true' />
        </figure>

        {/* Title — production: "Free rewards" with "rewards" in white */}
        <h3 className='mb-special-card__title'>
          Free <span className='mb-daily-card__highlight'>rewards</span>
        </h3>

        {/* Claim button — state-driven matching production */}
        <m.button
          data-testid='mb-daily-reward-claim'
          className='mb-special-card__btn mb-daily-card__claim-btn'
          whileTap={{ scale: 0.97 }}
          onClick={handleClick}
          disabled={hasClaimed}
        >
          {buttonLabel}
        </m.button>
      </div>

      {/* Footer — production: "Free coins once a day" */}
      <div className='mb-daily-card__footer'>Free coins once a day</div>
    </m.article>
  )
}

MBDailyRewardCardComponent.displayName = 'MBDailyRewardCard'

export const MBDailyRewardCard = memo(MBDailyRewardCardComponent)
