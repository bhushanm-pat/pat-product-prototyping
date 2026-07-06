import type { BrandId } from '@/app/brands'
import type { Quest, Reward } from '@/app/types/questline'
import { cn } from '@/app/utils/cn'
import { resolveSequentialSlimRewardIcon } from '@/app/utils/sequentialSlimBrandAssets'
import { getCardStatusLabel, getSequentialSlimRewardLabel } from './sequentialSlimQuestlineModel'

function SequentialSlimReward({
  reward,
  size,
  brandId,
}: {
  reward: Reward
  size: 'large' | 'small'
  brandId: BrandId
}) {
  const label = getSequentialSlimRewardLabel(reward)
  const iconSrc = resolveSequentialSlimRewardIcon(brandId, reward.type, reward.iconUrl)

  return (
    <div
      className={cn('flex w-full min-w-0 items-center justify-center', size === 'large' ? 'flex-col gap-1' : 'gap-1')}
    >
      <img
        src={iconSrc}
        alt=''
        className={cn(size === 'large' ? 'size-8' : 'size-5', 'shrink-0 object-contain')}
        aria-hidden='true'
      />
      <span
        className={cn(
          'sequential-slim-dialog__reward-text',
          'min-w-0 line-clamp-2 overflow-hidden text-ellipsis text-center font-black uppercase leading-[1.15]',
          'text-[var(--color-base-50)]',
          size === 'large' ? 'text-sm' : 'text-[0.72rem]',
        )}
        title={label}
      >
        {label}
      </span>
    </div>
  )
}

interface SequentialSlimQuestCardProps {
  isActive: boolean
  isLast: boolean
  lockedBadgeUrl: string | null
  quest: Quest
  brandId: BrandId
  refCallback?: (element: HTMLDivElement | null) => void
}

/**
 * Slim quest row with progress, lock/completed states, reward rail, and connector.
 */
export function SequentialSlimQuestCard({
  quest,
  isActive,
  isLast,
  lockedBadgeUrl,
  brandId,
  refCallback,
}: SequentialSlimQuestCardProps) {
  const objective = quest.description || quest.title
  const isLocked = quest.status === 'locked'
  const isCompleted = quest.status === 'completed' && quest.progress >= 100
  const rewardSize = quest.rewards.length <= 1 ? 'large' : 'small'
  const visibleQuestContent = !isLocked && !isCompleted
  const rewardColumnSize = quest.rewards.length > 2 ? 'large' : quest.rewards.length === 2 ? 'medium' : 'normal'

  return (
    <article
      ref={refCallback}
      className='sequential-slim-dialog__quest-card relative flex w-full scroll-mt-5 gap-4'
      aria-label={objective}
      data-status={quest.status}
      data-testid='sequential-slim-quest-card'
    >
      <div
        className={cn(
          'sequential-slim-dialog__quest-panel relative min-h-[5.75rem] flex-1 overflow-hidden rounded-lg',
          'bg-[var(--color-questline-background)]',
          isActive &&
            visibleQuestContent &&
            'sequential-slim-dialog__quest-panel--active border-b-2 border-[var(--color-base-30)] bg-[var(--color-base-20)]',
        )}
      >
        {visibleQuestContent && (
          <div className='flex h-full min-h-[5.75rem] flex-col justify-around gap-3 p-2'>
            <div className='flex h-10 items-center justify-between gap-3'>
              <div
                className='sequential-slim-dialog__quest-index flex size-10 shrink-0 items-center justify-center rounded-md border border-[var(--color-base-30)] bg-[var(--color-base-10)] text-xs font-black text-[var(--color-base-70)]'
                aria-hidden='true'
              >
                Q{String(quest.ranking)}
              </div>
              <h3
                className='sequential-slim-dialog__quest-title m-auto line-clamp-2 min-w-0 flex-1 overflow-hidden text-center text-sm font-bold leading-[1.4] text-[var(--color-base-100)]'
                title={objective}
              >
                {objective}
              </h3>
              <span className='sr-only'>{getCardStatusLabel(quest)}</span>
            </div>
            <div className='sequential-slim-dialog__progress-track relative h-4 overflow-hidden rounded-full bg-[var(--color-questline-progress-bg)]'>
              <div
                className='sequential-slim-dialog__progress-fill h-full rounded-full bg-[image:var(--gradient-loyalty-progress)] transition-[width] duration-500'
                style={{ width: `${String(Math.min(100, Math.max(0, Math.round(quest.progress))))}%` }}
              />
              <span className='absolute inset-0 flex items-center justify-center text-[0.72rem] font-black leading-none text-[var(--color-base-100)] drop-shadow'>
                {String(Math.round(quest.progress))}%
              </span>
            </div>
          </div>
        )}

        {isCompleted && (
          <div className='absolute inset-0 flex items-center justify-center rounded-lg bg-[var(--color-questline-claimed-overlay)]'>
            <span className='sequential-slim-dialog__complete-label rounded-full border border-[var(--color-green-400)] bg-[var(--color-base-0)] px-3 py-1 text-xs font-black text-[var(--color-green-400)]'>
              Done
            </span>
          </div>
        )}

        {isLocked && (
          <div className='absolute inset-0 flex items-center justify-center rounded-lg bg-[var(--color-questline-background)] backdrop-blur-sm'>
            {lockedBadgeUrl ? (
              <img
                src={lockedBadgeUrl}
                alt='Locked'
                className='sequential-slim-dialog__locked-badge h-14 w-auto object-contain'
              />
            ) : (
              <span className='sequential-slim-dialog__locked-label rounded-full border border-[var(--color-base-40)] bg-[var(--color-base-0)] px-3 py-1 text-xs font-black text-[var(--color-base-100)]'>
                Locked
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className={cn(
          'sequential-slim-dialog__reward-rail relative flex w-[5.75rem] shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-[var(--color-base-10)] p-1.5',
          isActive &&
            'sequential-slim-dialog__reward-rail--active border-b-2 border-[var(--color-base-30)] bg-[var(--color-base-20)]',
          rewardColumnSize === 'medium'
            ? 'h-[6.625rem]'
            : rewardColumnSize === 'large'
              ? 'h-[7.3125rem]'
              : 'h-[5.75rem]',
        )}
      >
        {quest.rewards.slice(0, 3).map((reward, index) => (
          <SequentialSlimReward
            key={`${quest.questCode}-${reward.type}-${String(index)}`}
            reward={reward}
            size={rewardSize}
            brandId={brandId}
          />
        ))}
        {quest.rewards.length === 0 && (
          <div className='flex min-h-16 items-center justify-center text-[0.65rem] font-bold uppercase text-[var(--color-text-secondary)]'>
            Bonus
          </div>
        )}
        {!isLast && (
          <span
            className={cn(
              'sequential-slim-dialog__reward-connector',
              'absolute -bottom-4 left-1/2 h-4 w-2 -translate-x-1/2 bg-[var(--color-base-10)]',
              isActive && 'bg-[var(--color-base-20)]',
            )}
            aria-hidden='true'
          />
        )}
      </div>
    </article>
  )
}
