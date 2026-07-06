import React, { useEffect, useMemo } from 'react'

import { ToggleGroup, type ToggleOption } from '@/demo-ui/components/ui/forms/ToggleGroup'

interface RewardSlotCountSelectorProps {
  availableSlotCounts: string[]
  slotCount: number
  onSlotCountChange: (count: number) => void
  disabled?: boolean
}

/**
 * Renders compact reward slot count choices for Figma chain-offer previews.
 */
export const RewardSlotCountSelector: React.FC<RewardSlotCountSelectorProps> = ({
  availableSlotCounts,
  slotCount,
  onSlotCountChange,
  disabled = false,
}) => {
  const options = useMemo<ToggleOption[]>(() => {
    return availableSlotCounts.map((count) => ({ value: count, label: count }))
  }, [availableSlotCounts])
  const slotCountValue = String(slotCount)
  const fallbackSlotCountValue = options[0]?.value
  const hasSelectedSlotCount = options.some((option) => option.value === slotCountValue)
  const activeSlotCountValue = hasSelectedSlotCount ? slotCountValue : fallbackSlotCountValue

  useEffect(() => {
    if (!disabled && !hasSelectedSlotCount && fallbackSlotCountValue !== undefined) {
      onSlotCountChange(Number(fallbackSlotCountValue))
    }
  }, [disabled, fallbackSlotCountValue, hasSelectedSlotCount, onSlotCountChange])

  if (options.length === 0) return null

  return (
    <div className='flex flex-col gap-1'>
      <span className='text-xs text-[var(--text-tertiary)]'>Reward Slots: {activeSlotCountValue}</span>
      <ToggleGroup
        ariaLabel='Reward slot count'
        data-testid='figma-theme-controls-slot-count'
        density='compact'
        distribution='content'
        onChange={(value) => {
          onSlotCountChange(Number(value))
        }}
        options={options}
        value={activeSlotCountValue ?? slotCountValue}
        disabled={disabled}
      />
    </div>
  )
}
