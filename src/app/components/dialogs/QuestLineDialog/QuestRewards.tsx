import type { Reward } from '@/app/types/questline'
import { formatRewardAmount, getRewardText } from '@/app/utils/transformQuestLineData'
import { getRewardTextColor, REWARD_TEXT_COLORS } from '@/app/utils/formatUtils'
import { Text, Button } from '@/app/components/ui'
import { sx } from '@/shared/utils/sx'

/** Native shows 2 rewards by default before expansion */
const REWARDS_IN_ROW = 2

/** Container background color token */
const CONTAINER_BG = 'var(--color-tournament-slider-bg)' // #4e187c

export interface QuestRewardsProps {
  rewards: Reward[]
  large?: boolean
  /** Whether to show all rewards or just first REWARDS_IN_ROW */
  isExpanded?: boolean
  /** Callback when "More" is clicked */
  onExpandClick?: () => void
}

/**
 * QuestRewards - Native RewardsSection styling reference:
 *
 * EXACT NATIVE VALUES (from QuestComponent/styles.ts & RewardsSection.tsx):
 * - rewardContainer: flexDirection: row, bg: base10 (#4e187c), overflow: hidden
 * - rewardSection: flex: 6, flexDirection: row, flexWrap: wrap, marginVertical: 8, paddingLeft: 8, rowGap: 8, marginRight: 23
 * - showRewardsText: fontSize: 12, fontWeight: 700
 * - QuestlineRewardSmall container: flexDirection: row, marginHorizontal: 4
 * - QuestlineRewardSmall image: width: 16, height: 16, marginHorizontal: 4
 * - rankText colors: theme.text (#ECC3FF), theme.textGold (#FFCE1A), theme.textGreen (#c6ff77)
 */

export const QuestRewards = ({ rewards, large = false, isExpanded = true, onExpandClick }: QuestRewardsProps) => {
  // Native: show first REWARDS_IN_ROW rewards, then "More" button
  const visibleRewards = isExpanded ? rewards : rewards.slice(0, REWARDS_IN_ROW)
  const hasMoreRewards = !isExpanded && rewards.length > REWARDS_IN_ROW

  if (rewards.length === 0) return null

  return (
    <div className='quest-rewards flex flex-row overflow-hidden' style={sx({ backgroundColor: CONTAINER_BG })}>
      {/* Native: rewardSection { flex: 6, flexDirection: row, flexWrap: wrap, marginVertical: 8, paddingLeft: 8, rowGap: 8, marginRight: 23 } */}
      <div
        className='quest-rewards__items flex flex-row flex-wrap items-center'
        style={sx({
          flex: 6,
          marginTop: '8px',
          marginBottom: '8px',
          paddingLeft: '8px',
          rowGap: '8px',
          marginRight: '23px',
        })}
      >
        {/* Native: showRewardsText { fontSize: 12, fontWeight: 700 } */}
        <Text
          variant='caption'
          weight='bold'
          className='quest-rewards__label flex-shrink-0'
          style={sx({ color: REWARD_TEXT_COLORS.DEFAULT, fontSize: '12px', fontWeight: 700 })}
        >
          You get:
        </Text>

        {visibleRewards.map((reward, index) => (
          <div
            key={`${reward.type}-${String(reward.amount)}-${String(index)}`}
            className={`quest-rewards__item flex items-center ${large ? 'flex-col justify-center' : ''}`}
            style={sx({
              gap: '4px',
              marginLeft: '4px',
              marginRight: '4px',
              width: large ? '64px' : 'auto',
              height: large ? '96px' : 'auto',
            })}
          >
            {/* Native: image { width: 16, height: 16, marginHorizontal: 4 } */}
            <div
              className='quest-rewards__icon relative flex-shrink-0 flex items-center justify-center'
              style={sx({
                width: large ? '48px' : '16px',
                height: large ? '48px' : '16px',
              })}
            >
              {reward.iconUrl && (
                <img src={reward.iconUrl} alt={getRewardText(reward)} className='block w-full h-full object-contain' />
              )}
              {reward.freeAdornmentUrl && (
                <img
                  src={reward.freeAdornmentUrl}
                  alt='Free'
                  className='absolute w-full h-auto top-0 left-0 z-[1] pointer-events-none'
                />
              )}
            </div>

            {/* Native: rankText { fontSize: 12, fontWeight: 500 } */}
            <div
              className={`flex items-baseline ${large ? 'flex-col items-center text-center mt-1' : ''}`}
              style={sx({ gap: large ? 0 : '4px' })}
            >
              <Text
                variant='caption'
                weight='bold'
                className='quest-rewards__amount'
                style={sx({
                  color: getRewardTextColor(reward.type),
                  fontSize: large ? '14px' : '12px',
                  fontWeight: 500,
                })}
              >
                {formatRewardAmount(reward)}
              </Text>
              <Text
                variant='caption'
                weight={large ? 'medium' : 'bold'}
                className={`quest-rewards__type ${large ? 'max-w-full overflow-hidden text-ellipsis' : ''}`}
                style={sx({
                  color: getRewardTextColor(reward.type),
                  fontSize: '12px',
                  fontWeight: 500,
                })}
              >
                {getRewardText(reward)}
              </Text>
            </div>
          </div>
        ))}
      </div>

      {/* Native: rewardMoreButton - shows "More" when there are more than REWARDS_IN_ROW rewards */}
      {hasMoreRewards && onExpandClick && (
        <div className='quest-rewards__more flex items-center justify-center' style={sx({ flex: 1 })}>
          <Button
            data-testid='quest-rewards-expand-click'
            variant='link'
            size='sm'
            onClick={onExpandClick}
            className='quest-rewards__more-button uppercase'
            style={sx({ color: REWARD_TEXT_COLORS.DEFAULT, fontSize: '12px' })}
          >
            More
          </Button>
        </div>
      )}
    </div>
  )
}
