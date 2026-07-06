/**
 * RandomRewardPlacement Component
 *
 * Popup shown when a random reward is available.
 * Prompts user to open the wheel mini-game.
 *
 * Production translation keys:
 * - popup_placement_title: "A Surprise Reward Awaits!"
 * - popup_placement_desc: "Click to reveal your surprise. What could it be?"
 * - popup_placement_btn_assigned: "Open"
 */

import { m, AnimatePresence } from 'motion/react'
import { Modal, Button, Text } from '@/app/components/ui'
import type { RandomReward } from '@/app/types/random-reward'

export interface RandomRewardPlacementProps {
  /** Whether the popup is visible */
  isOpen: boolean
  /** The random reward data */
  reward: RandomReward | null
  /** Callback when user clicks Open */
  onOpen: () => void
  /** Callback when popup is dismissed */
  onDismiss: () => void
}

/**
 * Renders the Random Reward Placement mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RandomRewardPlacement({ isOpen, reward, onOpen, onDismiss }: RandomRewardPlacementProps) {
  if (!reward) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <Modal
          isOpen={true}
          onClose={onDismiss}
          size='sm'
          showCloseButton={true}
          closeOnBackdropClick={true}
          closeOnEscape={true}
          backdropClassName='!bg-[var(--color-random-reward-backdrop)]'
        >
          <Modal.Content className='p-6'>
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className='flex flex-col items-center gap-4'
            >
              {/* Reward Icon */}
              <m.div
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className='relative'
              >
                <img
                  src={reward.iconLargeClosed}
                  alt={reward.displayName}
                  className='w-24 h-24 object-contain'
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.currentTarget.src = '/assets/images/random-rewards/icons/icon-large-closed.webp'
                  }}
                />
                {/* Animated glow */}
                <m.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 rounded-full bg-[var(--color-primary)] blur-xl -z-10'
                />
              </m.div>

              {/* Title */}
              <Text variant='h3' weight='bold' className='text-center text-[var(--text-primary)]'>
                A Surprise Reward Awaits!
              </Text>

              {/* Description */}
              <Text variant='body' className='text-center text-[var(--text-secondary)]'>
                {reward.displayTagline || 'Click to reveal your surprise. What could it be?'}
              </Text>

              {/* Open Button */}
              <m.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className='w-full max-w-[160px] mt-2'
              >
                <Button
                  data-testid='random-reward-placement-open'
                  variant='action'
                  size='lg'
                  fullWidth
                  onClick={onOpen}
                >
                  Open
                </Button>
              </m.div>
            </m.div>
          </Modal.Content>
        </Modal>
      )}
    </AnimatePresence>
  )
}

export default RandomRewardPlacement
