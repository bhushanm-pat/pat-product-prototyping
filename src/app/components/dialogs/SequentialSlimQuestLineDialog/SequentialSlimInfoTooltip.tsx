import { useState } from 'react'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'

/**
 * Header info icon with a "How does it work?" tooltip for the Sequential Slim
 * questline dialog. Opens on hover or focus and toggles on tap.
 *
 * @param props - Quest count rendered into the tooltip copy
 * @returns Info icon button with its tooltip
 *
 * @example
 * ```tsx
 * <SequentialSlimInfoTooltip questCount={quests.length} />
 * ```
 */
export function SequentialSlimInfoTooltip({ questCount }: { questCount: number }) {
  const [isTooltipOpen, setIsTooltipOpen] = useState(false)

  return (
    <div
      className='sequential-slim-dialog__info absolute left-2 top-2 z-10'
      onMouseEnter={() => {
        setIsTooltipOpen(true)
      }}
      onMouseLeave={() => {
        setIsTooltipOpen(false)
      }}
    >
      <button
        data-testid='sequential-slim-info'
        type='button'
        className='sequential-slim-dialog__info-button flex size-11 items-center justify-center rounded-full bg-transparent p-0 text-[var(--color-base-40)] transition-colors hover:text-[var(--color-base-100)]'
        aria-label='How does it work?'
        aria-expanded={isTooltipOpen}
        aria-describedby={isTooltipOpen ? 'sequential-slim-info-tooltip' : undefined}
        style={{ minHeight: 44, minWidth: 44 }}
        onClick={() => {
          setIsTooltipOpen((open) => !open)
        }}
        onFocus={() => {
          setIsTooltipOpen(true)
        }}
        onBlur={() => {
          setIsTooltipOpen(false)
        }}
      >
        <BrandDialogIcon type='info' className='text-base font-black leading-none' />
      </button>
      {isTooltipOpen && (
        <div
          id='sequential-slim-info-tooltip'
          role='tooltip'
          data-testid='sequential-slim-info-tooltip'
          className='sequential-slim-dialog__info-tooltip absolute left-0 top-full z-20 w-60 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface-elevated)] p-3 text-start shadow-lg'
        >
          <p className='text-xs font-bold leading-snug text-[var(--color-text-primary)]'>How does it work?</p>
          <p className='mt-1 text-xs font-medium leading-snug text-[var(--color-text-secondary)]'>
            Complete all {String(questCount)} quests to unlock rewards. Complete all before the time runs out to earn
            the ultimate reward.
          </p>
        </div>
      )}
    </div>
  )
}
