import type { CSSProperties } from 'react'
import { m as MotionEl } from 'motion/react'
import { AlbumSetIcon } from '@/app/components/ui/AlbumSetIcon/AlbumSetIcon'
import type { AlbumReward, AlbumSet } from '@/app/stores/albums/useAlbumStore'
import { formatCompact } from '@/app/utils/formatUtils'

interface CardSetBannerProps {
  set: AlbumSet
  owned: number
  total: number
  albumFont?: string
  bannerSubtitle: string
  isSetComplete: boolean
  isRecycleMode: boolean
  isClaiming: boolean
  rewardsClaimed: boolean
}

interface CardSetBannerRewardsProps {
  rewards: readonly AlbumReward[]
  isClaiming: boolean
  rewardsClaimed: boolean
}

/**
 * Renders the set hero banner, collection icon, subtitle, and reward strip for the detail modal.
 */
export function CardSetBanner({
  set,
  owned,
  total,
  albumFont,
  bannerSubtitle,
  isSetComplete,
  isRecycleMode,
  isClaiming,
  rewardsClaimed,
}: CardSetBannerProps) {
  return (
    <div className='pf-set-detail__banner'>
      <div className='pf-set-detail__banner-img-wrap'>
        <img src={set.headerImage} alt='' className='pf-set-detail__banner-img' draggable={false} />
      </div>

      <div className='pf-set-detail__banner-overlay'>
        <div className='pf-set-detail__banner-icon'>
          <AlbumSetIcon
            name={set.name}
            image={set.image}
            baseColor={set.baseColor}
            owned={owned}
            total={total}
            size={95}
            fontFamily={albumFont}
            hideProgress
            hideCheck
          />
        </div>

        <p
          className={`pf-set-detail__banner-subtitle${isSetComplete ? ' pf-set-detail__banner-subtitle--complete' : ''}`}
        >
          {bannerSubtitle}
        </p>

        {!isRecycleMode && (
          <CardSetBannerRewards rewards={set.rewards} isClaiming={isClaiming} rewardsClaimed={rewardsClaimed} />
        )}
      </div>
    </div>
  )
}

function CardSetBannerRewards({ rewards, isClaiming, rewardsClaimed }: CardSetBannerRewardsProps) {
  return (
    <div className='pf-set-detail__banner-rewards'>
      {rewards.map((reward, ri) => (
        <MotionEl.div
          key={reward.type}
          className={`pf-set-detail__banner-reward-item${isClaiming ? ' is-claiming' : ''}`}
          initial={{ opacity: 0, scale: 0, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.15 + ri * 0.08 }}
          style={isClaiming ? ({ '--claim-stagger': `${String(ri * 0.12)}s` } as CSSProperties) : undefined}
        >
          <img src={reward.icon} alt={reward.label} className='pf-set-detail__banner-reward-img' draggable={false} />
          <span className='pf-set-detail__banner-reward-amount'>{formatCompact(reward.amount)}</span>
          <span className='pf-set-detail__banner-reward-label'>{reward.label}</span>
          {rewardsClaimed && (
            <div className='pf-set-detail__reward-check' aria-label='Claimed'>
              <svg viewBox='0 0 24 24' fill='none' style={{ color: 'var(--color-success)' }}>
                <path
                  d='M5 13l4 4L19 7'
                  stroke='currentColor'
                  strokeWidth='3.5'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </div>
          )}
        </MotionEl.div>
      ))}
    </div>
  )
}
