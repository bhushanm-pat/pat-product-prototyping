import { cn } from '@/app/utils/cn'
import React from 'react'
import type { Quest } from '@/app/types/questline'
import { ModalCelebrationsCoinsFountain } from '@/app/components/rewards/modal-celebrations/framer/ModalCelebrationsCoinsFountain'
import { Button, Text } from '@/app/components/ui'
import { CompletedOverlay } from './CompletedOverlay'
import { LockedOverlay } from './LockedOverlay'
import { QuestRewards } from './QuestRewards'
import { m as MotionEl } from 'motion/react'

export interface QuestCardProps extends Quest {
  onAction?: (questCode: string, action: 'go' | 'claim') => void
}

/**
 * QuestCard - Native styling reference (QuestComponent/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - card: marginBottom: 6
 * - wrapper: bg #3A125DD9 (questlineBackground), border #4A1776 (questLineBorder), borderWidth: 2, borderRadius: 8
 * - cardSection: padding: 8, paddingBottom: 12
 * - progressBar bg: #4e187c (questLineProgressBarBackground)
 * - progressFill: green gradient
 * - button: height: 36, borderRadius: 32, minWidth: 72
 * - rewardContainer bg: #4e187c (base10)
 * - showDetails: borderTopColor: #4A1776, borderTopWidth: 2, paddingVertical: 8
 */

const getProgressWidth = (progress: number) => {
  const rounded = Math.round(progress / 5) * 5
  return `${String(rounded)}%`
}

/**
 * Renders the Quest Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestCard = ({ questCode, title, description, status, progress, rewards, onAction }: QuestCardProps) => {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [showCoinFountain, setShowCoinFountain] = React.useState(false)
  const [fountainOrigin, setFountainOrigin] = React.useState({ x: 0, y: 0 })
  const [animationKey, setAnimationKey] = React.useState(0)
  const claimButtonRef = React.useRef<HTMLButtonElement>(null)

  const isLocked = status === 'locked'
  const isCompleted = status === 'completed'
  const hasRewards = rewards.length > 0
  const hasMoreThanTwoRewards = rewards.length > 2
  // Native: expandButtonVisible = isLocked ? hasMoreRewards : description?.length || hasMoreRewards
  const canExpand = !isLocked && (description !== '' || hasMoreThanTwoRewards)

  const handleActionClick = () => {
    if (status === 'in_progress' && onAction) {
      onAction(questCode, 'go')
    } else if (status === 'unclaimed' && onAction) {
      const button = claimButtonRef.current
      if (button) {
        const rect = button.getBoundingClientRect()
        setFountainOrigin({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        })
        setAnimationKey((prev) => prev + 1)
        setShowCoinFountain(true)
      }
      onAction(questCode, 'claim')
    }
  }

  const getActionButtonText = () => {
    switch (status) {
      case 'in_progress':
        return 'Go'
      case 'unclaimed':
        return 'Claim'
      case 'completed':
        return 'Completed'
      default:
        return ''
    }
  }

  const getButtonVariant = () => {
    switch (status) {
      case 'in_progress':
        return 'action' as const
      case 'unclaimed':
        return 'cta' as const
      default:
        return 'cta' as const
    }
  }

  return (
    <div className='quest-card w-full relative mb-[var(--questline-card-margin-b)]' data-status={status}>
      {/* Native: bg #3A125DD9, border #4A1776, borderWidth: 2, borderRadius: 8 */}
      <div
        className={cn(
          'quest-card__frame relative overflow-hidden rounded-lg bg-[var(--color-questline-background)] border-2 border-[var(--color-questline-border)]',
          { 'py-6': isLocked },
        )}
      >
        {/* Header - Native: cardSection padding: 8, paddingBottom: 12 */}
        <div className='relative p-[var(--questline-card-padding)] pb-[var(--questline-card-padding-b)]'>
          <div className='flex justify-between items-center gap-3 mb-2.5'>
            <div className='flex-1 flex flex-col gap-1'>
              <Text
                as='h3'
                variant='body'
                weight='bold'
                className='quest-card__title text-left text-[var(--color-base-50)]'
              >
                {title}
              </Text>
              {isExpanded && description && !isLocked && (
                <Text variant='body' className='quest-card__description text-sm text-[var(--color-base-60)]'>
                  {description}
                </Text>
              )}
            </div>
            {!isLocked && status !== 'completed' && (
              <Button
                data-testid='quest-card-action-click'
                ref={claimButtonRef}
                variant={getButtonVariant()}
                size='sm'
                onClick={handleActionClick}
                aria-label={`${getActionButtonText()} quest: ${title}`}
                className={`quest-card__action quest-card__action--${status} uppercase flex-shrink-0 min-w-[72px] h-9 text-sm`}
              >
                {getActionButtonText()}
              </Button>
            )}
          </div>

          {/* Progress bar - Native: height 24px, borderRadius: 50 (pill), bg #7A468E (buttonDefaultColor), gradient fill */}
          <div className='relative'>
            <div
              className='quest-card__progress-track relative w-full overflow-hidden h-6 rounded-[50px] bg-[var(--color-base-20)]'
              role='progressbar'
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Quest progress: ${String(Math.round(progress))}%`}
            >
              <div
                className='quest-card__progress-fill absolute left-0 top-0 h-full transition-[width] duration-500 ease-out rounded-[50px] bg-[var(--gradient-loyalty-progress)]'
                style={{ width: getProgressWidth(progress) }}
              />
              <Text
                variant='caption'
                weight='bold'
                className='quest-card__progress-text absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] text-sm font-bold text-white [text-shadow:var(--shadow-text)]'
                aria-hidden='true'
              >
                {Math.round(progress)}%
              </Text>
            </div>
          </div>
        </div>

        {/* Rewards section - Native: ALWAYS visible, shows first 2 rewards with "More" button */}
        {hasRewards && !isLocked && (
          <QuestRewards
            rewards={rewards}
            isExpanded={isExpanded}
            onExpandClick={() => {
              setIsExpanded(true)
            }}
          />
        )}

        {/* Show details button - Native: borderTopColor: #4A1776, borderTopWidth: 2, paddingVertical: 8 */}
        {canExpand && (
          <MotionEl.button
            data-testid='quest-card-is-expanded'
            type='button'
            onClick={() => {
              setIsExpanded(!isExpanded)
            }}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Hide quest details' : 'Show quest details'}
            className='quest-card__details-toggle w-full flex items-center justify-center uppercase transition-colors border-t-2 border-[var(--color-questline-border)] py-[var(--questline-card-border-top-padding-y)] px-2 text-xs font-bold text-[var(--color-base-50)] gap-2 bg-transparent'
          >
            {isExpanded ? 'SHOW LESS' : 'SHOW DETAILS'}
            <span className='text-base' aria-hidden='true'>
              {isExpanded ? '▲' : '▼'}
            </span>
          </MotionEl.button>
        )}

        {isLocked && <LockedOverlay />}
        {isCompleted && <CompletedOverlay hasRewards={hasRewards} />}
      </div>

      {showCoinFountain && (
        <ModalCelebrationsCoinsFountain
          key={animationKey}
          originX={fountainOrigin.x}
          originY={fountainOrigin.y}
          onComplete={() => {
            setShowCoinFountain(false)
          }}
        />
      )}
    </div>
  )
}
