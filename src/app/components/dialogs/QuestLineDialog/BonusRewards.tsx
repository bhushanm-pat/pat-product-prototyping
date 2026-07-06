import { cn } from '@/app/utils/cn'
import type { BonusRewardsProps } from '@/app/types/questline'
import { formatRewardAmount, getRewardText } from '@/app/utils/transformQuestLineData'
import { getRewardTextColorClass } from '@/app/utils/formatUtils'
import { Button, Text, SectionHeader, RewardBox } from '@/app/components/ui'

const MAX_REWARDS_PREVIEW = 4

/**
 * BonusRewards - Native styling reference (SimpleListWithBonuses/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - rewards: bg #3A125DD9 (questlineBackground), border #4A1776 (questLineBorder), borderWidth: 2, borderRadius: 8
 * - rewardsTitle: paddingVertical: 10, bg #7A468E (questLineHeaderBackground)
 * - title: color #ECC3FF (theme.text), fontWeight: 700, fontSize: 14, textAlign: center
 * - reward box: bg #4e187c (cardLightBackground), borderColor: transparent, borderWidth: 2, borderRadius: 6, w: 64, h: 64
 * - rewardTextGC: color #FFCE1A (gold)
 * - rewardTextSC: color #c6ff77 (accentSecondary)
 * - rewardTextDefault: color #ECC3FF (theme.text)
 */

export const BonusRewards = ({ rewards, claimed, progressRequired, completedQuests, onClaim }: BonusRewardsProps) => {
  // All quests must be at 100% progress to unlock bonus
  const allQuestsCompleted = completedQuests >= progressRequired
  const canClaim = allQuestsCompleted && !claimed

  const rewardsToShow = rewards.slice(0, MAX_REWARDS_PREVIEW)

  return (
    <div className='bonus-rewards w-full flex flex-col p-0 gap-2 mb-2'>
      {/* Card - Native: bg questlineBackground, border questLineBorder, borderWidth: 2, borderRadius: 8 */}
      <div className='bonus-rewards__card rounded-lg overflow-hidden bg-[var(--color-questline-background)] border-2 border-[var(--color-base-10)]'>
        {/* Header - Using SectionHeader component */}
        <SectionHeader className='bonus-rewards__title' variant='card' size='md'>
          BONUS REWARDS
        </SectionHeader>

        {/* Content - Native: rewardsContainer columnGap: 18, padding not specified but appears ~16 */}
        <div className='bonus-rewards__items flex flex-row justify-center items-start flex-wrap p-4 gap-[18px]'>
          {rewardsToShow.map((reward, index) => (
            <div
              key={`${reward.type}-${String(reward.amount)}-${String(index)}`}
              className='bonus-rewards__item flex flex-col items-center mt-3 min-w-[25%] gap-2'
            >
              <RewardBox
                iconUrl={reward.iconUrl}
                freeAdornmentUrl={reward.freeAdornmentUrl}
                claimed={claimed}
                size='lg'
              />
              {/* Native: fontWeight: 700, fontSize: 12, textAlign: center, marginTop: 8, lineHeight: 20, maxWidth: 64 */}
              <Text
                variant='caption'
                weight='bold'
                className={cn(
                  'bonus-rewards__reward-text',
                  'text-center uppercase text-xs leading-5 max-w-[64px]',
                  getRewardTextColorClass(reward.type),
                )}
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

      {/* Production behavior:
          - canClaim (not yet claimed): Show "Claim" button
          - claimed: Button DISAPPEARS (not "CLAIMED" - just gone)
          - not unlocked yet (not all quests completed): No button shown
      */}
      {canClaim && (
        <Button
          data-testid='bonus-rewards-claim'
          variant='cta'
          size='lg'
          onClick={onClaim}
          className='bonus-rewards__claim w-full uppercase tracking-wider'
        >
          Claim
        </Button>
      )}
    </div>
  )
}
