/**
 * VisualStyleSelector Component
 *
 * Toggle between Normal, Figma (classic), and Figma Dynamic visual styles.
 * When Figma Dynamic is selected, shows inline controls for foreground,
 * rewards, slot count, and reward regeneration.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import type { ChainOfferVisualStyle } from '@/app/chainoffer-simulator'
import { useFigmaChainOfferDisplayStore } from '@/app/stores/offers/useFigmaChainOfferDisplayStore'
import { ToggleGroup, type ToggleOption } from '@/demo-ui/components/ui/forms/ToggleGroup'
import { Switch } from '@/demo-ui/components/ui/forms/Switch'
import { Button } from '@/demo-ui/components/ui/Button'
import { RewardSlotCountSelector } from './RewardSlotCountSelector'

interface VisualStyleSelectorProps {
  style: ChainOfferVisualStyle
  onStyleChange: (style: ChainOfferVisualStyle) => void
  disabled?: boolean
}

const STYLE_OPTIONS: ToggleOption<ChainOfferVisualStyle>[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'figma', label: 'Figma' },
  { value: 'figma-dynamic', label: 'Dynamic' },
]

/**
 * Renders the Visual Style Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const VisualStyleSelector: React.FC<VisualStyleSelectorProps> = ({ style, onStyleChange, disabled = false }) => {
  const {
    showForeground,
    showRewards,
    slotCount,
    hasForeground,
    hasRewardData,
    availableSlotCounts,
    setShowForeground,
    setShowRewards,
    setSlotCount,
    reroll,
  } = useFigmaChainOfferDisplayStore(
    useShallow((s) => ({
      showForeground: s.showForeground,
      showRewards: s.showRewards,
      slotCount: s.slotCount,
      hasForeground: s.hasForeground,
      hasRewardData: s.hasRewardData,
      availableSlotCounts: s.availableSlotCounts,
      setShowForeground: s.setShowForeground,
      setShowRewards: s.setShowRewards,
      setSlotCount: s.setSlotCount,
      reroll: s.reroll,
    })),
  )

  return (
    <div className='space-y-3'>
      <div className='flex flex-col gap-1'>
        <label className='text-xs font-medium text-[var(--text-secondary)]'>Visual Style</label>
        <ToggleGroup
          ariaLabel='Chain offer visual style'
          data-testid='visual-style-selector'
          options={STYLE_OPTIONS}
          value={style}
          onChange={onStyleChange}
          disabled={disabled}
        />
      </div>

      {/* Dynamic-only controls */}
      {style === 'figma-dynamic' && (
        <div className='space-y-3 ps-1'>
          {hasForeground && (
            <Switch
              data-testid='figma-theme-controls-foreground'
              checked={showForeground}
              onCheckedChange={setShowForeground}
              label='Show Foreground'
              disabled={disabled}
            />
          )}

          {hasRewardData && (
            <>
              <Switch
                data-testid='figma-theme-controls-rewards'
                checked={showRewards}
                onCheckedChange={setShowRewards}
                label='Show Rewards'
                disabled={disabled}
              />

              {availableSlotCounts.length > 0 && (
                <RewardSlotCountSelector
                  availableSlotCounts={availableSlotCounts}
                  onSlotCountChange={setSlotCount}
                  slotCount={slotCount}
                  disabled={disabled}
                />
              )}

              <Button
                data-testid='figma-theme-controls-reroll'
                variant='secondary'
                size='sm'
                onClick={reroll}
                disabled={disabled}
              >
                Reroll Rewards
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
