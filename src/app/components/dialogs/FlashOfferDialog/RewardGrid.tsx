import { m } from 'motion/react'

import type { BrandCurrencyIcons } from '@/app/brands/_types'
import type { RewardItem } from '@/app/types/flash-offer'

import { getRewardIcon } from './rewardIcon'

function RewardTile({
  reward,
  currencyIcons,
  className = 'flash-offer__reward-item',
  delay,
}: {
  reward: RewardItem
  currencyIcons?: BrandCurrencyIcons
  className?: string
  delay: number
}) {
  return (
    <m.div
      className={className}
      data-testid='flash-offer-reward-item'
      data-reward-type={reward.type}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className='flash-offer__reward-icon-row'>
        <img className='flash-offer__reward-icon' src={getRewardIcon(reward, currencyIcons)} alt={reward.label} />
        <span className='flash-offer__reward-amount'>{reward.amount}</span>
      </div>
      <span className='flash-offer__reward-label'>{reward.label}</span>
    </m.div>
  )
}

/** Responsive reward grid for one to four offer rewards. */
export function RewardGrid({ rewards, currencyIcons }: { rewards: RewardItem[]; currencyIcons?: BrandCurrencyIcons }) {
  const count = rewards.length

  const gridClass =
    count === 1
      ? 'flash-offer__reward-grid flash-offer__reward-grid--1'
      : count === 3
        ? 'flash-offer__reward-grid flash-offer__reward-grid--3'
        : 'flash-offer__reward-grid flash-offer__reward-grid--2col'

  if (count === 3) {
    const first = rewards[0]
    if (!first) return null

    return (
      <div data-testid='flash-offer-reward-grid' className={gridClass}>
        <RewardTile
          reward={first}
          currencyIcons={currencyIcons}
          className='flash-offer__reward-item flash-offer__reward-item--full'
          delay={0.25}
        />
        <div className='flash-offer__reward-row'>
          {rewards.slice(1).map((reward, i) => (
            <RewardTile key={reward.type} reward={reward} currencyIcons={currencyIcons} delay={0.3 + i * 0.1} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div data-testid='flash-offer-reward-grid' className={gridClass}>
      {rewards.map((reward, i) => (
        <RewardTile
          key={reward.type}
          reward={reward}
          currencyIcons={currencyIcons}
          className={`flash-offer__reward-item${count === 1 ? ' flash-offer__reward-item--full' : ''}`}
          delay={0.25 + i * 0.1}
        />
      ))}
    </div>
  )
}
