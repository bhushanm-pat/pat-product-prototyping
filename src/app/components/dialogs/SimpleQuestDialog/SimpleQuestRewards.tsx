import type { BonusRewardsProps } from '@/app/types/questline'
import { formatRewardAmount, getRewardText } from '@/app/utils/transformQuestLineData'
import { getRewardTextColor } from '@/app/utils/formatUtils'
import { Text, RewardBox } from '@/app/components/ui'
import { sx } from '@/shared/utils/sx'

const MAX_REWARDS_PREVIEW = 4

/**
 * SimpleQuestRewards - Native styling reference (QuestlineReward/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - container: { marginTop: 12, minWidth: '25%', alignItems: 'center' }
 * - reward: { backgroundColor: #4e187c (cardLightBackground), width: 64, height: 64,
 *             borderColor: 'transparent', borderWidth: 2, borderRadius: 6 }
 * - rewardTextDefault: { color: #ECC3FF (theme.text), fontWeight: 700, fontSize: 12,
 *                        textAlign: center, marginTop: 8, lineHeight: 20, maxWidth: 64,
 *                        textTransform: uppercase }
 * - rewardTextGC: { color: #25ECFF (accentPrimary) } - CYAN for GC
 * - rewardTextSC: { color: #c6ff77 (accentSecondary) } - GREEN for SC
 *
 * NOTE: Native reward boxes have TRANSPARENT borders, NOT cyan borders!
 */

export const SimpleQuestRewards = ({ rewards }: BonusRewardsProps) => {
  const rewardsToShow = rewards.slice(0, MAX_REWARDS_PREVIEW)

  return (
    <div className='w-full'>
      {/* Using RewardBox component */}
      <div className='flex flex-row justify-center items-start flex-wrap' style={sx({ gap: '18px' })}>
        {rewardsToShow.map((reward, index) => (
          <div
            key={`${reward.type}-${String(reward.amount)}-${String(index)}`}
            className='flex flex-col items-center'
            style={sx({ marginTop: '12px', minWidth: '25%' })}
          >
            <RewardBox iconUrl={reward.iconUrl} freeAdornmentUrl={reward.freeAdornmentUrl} size='lg' />
            {/* Reward text with currency-specific formatting */}
            <Text
              variant='caption'
              weight='bold'
              className='text-center uppercase'
              style={sx({
                color: getRewardTextColor(reward.type),
                fontSize: '12px',
                marginTop: '8px',
                lineHeight: '20px',
                maxWidth: '64px',
              })}
            >
              {reward.type === 'GC' && `GC ${formatRewardAmount(reward)}`}
              {reward.type === 'SC' && `FREE SC ${formatRewardAmount(reward)}`}
              {reward.type === 'FREE_SPINS' && `${String(reward.amount)} FREE SPINS`}
              {reward.type !== 'GC' && reward.type !== 'SC' && reward.type !== 'FREE_SPINS' && getRewardText(reward)}
            </Text>
          </div>
        ))}
      </div>
    </div>
  )
}
