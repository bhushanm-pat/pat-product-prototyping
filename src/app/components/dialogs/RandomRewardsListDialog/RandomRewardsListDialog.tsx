/**
 * RandomRewardsListDialog Component - Production-faithful implementation
 *
 * Shows a grid of available random rewards that users can open.
 * Matches production RandomRewardsDialog from @patrianna-ui-features/random-rewards.
 *
 * Production translation keys:
 * - popup_placement_title: "A Surprise Reward Awaits!"
 * - popup_placement_desc1: "Spin the wheel to find out"
 * - popup_placement_desc2: "what reward you won!"
 * - popup_placement_btn_assigned: "Open"
 * - popup_placement_btn_completed: "Opened"
 */

import { useMemo } from 'react'
import { m, LazyMotion, domAnimation } from 'motion/react'
import { Modal, Button, Text } from '@/app/components/ui'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import type { RandomReward } from '@/app/types/random-reward'
import { CloseButton } from '@/app/components/shared/CloseButton'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import type { AnimationType } from '@/app/animations/revealAnimations'

export interface RandomRewardsListDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** Available random rewards to display */
  rewards: RandomReward[]
  /** Callback when user clicks to open a reward */
  onOpenReward: (rewardCode: string) => void
  /** Callback when dialog closes */
  onClose: () => void
  /** Animation type for reveal animations */
  animationType?: AnimationType
}

/**
 * Renders the Random Rewards List Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RandomRewardsListDialog({
  isOpen,
  rewards,
  onOpenReward,
  onClose,
  animationType = 'none',
}: RandomRewardsListDialogProps) {
  const { getParameters } = useAnimationParametersActions()

  // Filter to show only assigned rewards
  const assignedRewards = rewards.filter((r) => r.status === 'assigned')
  const isSingleReward = assignedRewards.length === 1

  // Get animation config - same pattern as other dialogs
  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  // Note: Production auto-opens wheel for single reward in the caller component,
  // so this dialog should only be shown when there are 2+ rewards.

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='md'
      showCloseButton={false}
      closeOnBackdropClick={false}
      closeOnEscape={true}
      backdropClassName='!bg-[var(--color-random-reward-backdrop)]'
    >
      <Modal.Content className='p-6 relative'>
        {/* Close button */}
        <CloseButton
          data-testid='random-rewards-list-dialog-close-button'
          onClick={onClose}
          className='absolute top-2 right-2 z-10'
        />

        <LazyMotion features={domAnimation}>
          {/* Key includes animationType so changing type remounts and replays animation */}
          <PopupRevealStagger
            key={`random-rewards-list-stagger-${animationType}`}
            variants={animation.containerVariants}
            className='flex flex-col items-center text-center'
          >
            {/* Title */}
            <m.div variants={animation.layer1Variants}>
              <Text
                variant='h2'
                weight='bold'
                className='mb-2 text-[var(--text-primary)] uppercase'
                style={{ fontSize: '24px', lineHeight: 1 }}
              >
                A Surprise Reward Awaits!
              </Text>
            </m.div>

            {/* Description */}
            <m.div variants={animation.layer1Variants}>
              <Text
                variant='body'
                className='mb-6 text-[var(--text-secondary)] max-w-[280px]'
                style={{ fontSize: '14px' }}
              >
                Spin the wheel to find out
                <br />
                what reward you won!
              </Text>
            </m.div>

            {/* Rewards Grid - regular div for layout, tiles are m.div for staggering */}
            {/* Using regular div so tiles can be staggered by parent containerVariants */}
            <div
              className={`grid gap-4 w-full ${isSingleReward ? 'grid-cols-1 max-w-[220px] mx-auto' : 'grid-cols-2'}`}
            >
              {/* Each tile is staggered via layer2Variants - same pattern as ChainOfferDialog items */}
              {assignedRewards.map((reward) => (
                <m.div
                  key={reward.code}
                  variants={animation.layer2Variants}
                  className={`
                    relative flex flex-col items-center justify-end
                    p-3 rounded-2xl
                    bg-[var(--color-base-5)]
                    ${isSingleReward ? 'p-4' : ''}
                  `}
                >
                  {/* Reward Image */}
                  <div
                    className={`
                      flex items-end justify-center mb-4
                      ${isSingleReward ? 'h-[160px]' : 'h-[130px]'}
                    `}
                  >
                    <img
                      src={reward.iconLargeClosed}
                      alt={reward.displayName}
                      className='max-w-full max-h-full object-contain'
                      onError={(e) => {
                        // Fallback if image fails to load
                        e.currentTarget.src = '/assets/images/random-rewards/icons/icon-large-closed.webp'
                      }}
                    />
                  </div>

                  {/* Open Button - assigned rewards can be opened */}
                  <Button
                    data-testid='random-rewards-list-dialog-open-reward'
                    variant='action'
                    size='md'
                    onClick={() => {
                      onOpenReward(reward.code)
                    }}
                    className='w-full'
                  >
                    Open
                  </Button>
                </m.div>
              ))}
            </div>
          </PopupRevealStagger>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}

export default RandomRewardsListDialog
