/**
 * TypeSelector Component
 *
 * Toggles for questline visual style and quick quest-count selection.
 * One quest renders the simple-quest dialog; two or more render a questline.
 */

import React, { useMemo } from 'react'
import { ToggleGroup, type ToggleOption } from '@/demo-ui/components/ui/forms/ToggleGroup'
import type { VisualStyle } from '@/app/questline-simulator'

interface TypeSelectorProps {
  /** Number of quests (1 = simple quest, 2+ = questline) */
  questCount: number
  /** Maximum quest count allowed by the current visual style */
  maxQuestCount: number
  /** Minimum quest count allowed by the current visual style */
  minQuestCount: number
  /** Handler for quest count change */
  onQuestCountChange: (count: number) => void
  /** Current visual style */
  visualStyle: VisualStyle
  /** Handler for visual style change */
  onVisualStyleChange: (style: VisualStyle) => void
  /** Whether the selector is disabled */
  disabled?: boolean
}

/** Quick-pick quest counts; larger questlines remain editable via Advanced. */
const QUEST_COUNT_CHOICES = [1, 2, 3, 4, 5] as const
const MAX_QUICK_QUEST_COUNT = 5

const VISUAL_STYLE_OPTIONS = [
  { value: 'normal' as const, label: 'Normal' },
  { value: 'figma' as const, label: 'Figma' },
  { value: 'sequential_slim' as const, label: 'Slim' },
]

/**
 * Renders the Type Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TypeSelector: React.FC<TypeSelectorProps> = ({
  questCount,
  maxQuestCount,
  minQuestCount,
  onQuestCountChange,
  visualStyle,
  onVisualStyleChange,
  disabled = false,
}) => {
  const questCountOptions = useMemo<ToggleOption[]>(() => {
    const options: ToggleOption[] = QUEST_COUNT_CHOICES.map((count) => ({
      value: String(count),
      label: String(count),
      disabled: count > maxQuestCount || count < minQuestCount,
    }))
    // Quest lists grown past the quick picks (via Advanced) stay representable
    // so the ToggleGroup fallback cannot silently shrink them.
    if (questCount > MAX_QUICK_QUEST_COUNT) {
      options.push({ value: String(questCount), label: String(questCount) })
    }
    return options
  }, [maxQuestCount, minQuestCount, questCount])

  return (
    <div className='space-y-3'>
      {/* Visual Style Toggle */}
      <div>
        <label className='block text-xs font-medium text-text-secondary uppercase tracking-wider mb-2'>
          Visual Style
        </label>
        <ToggleGroup
          ariaLabel='Questline visual style'
          options={VISUAL_STYLE_OPTIONS}
          value={visualStyle}
          onChange={onVisualStyleChange}
          disabled={disabled}
        />
      </div>

      {/* Quest Count Toggle */}
      <div>
        <label className='block text-xs font-medium text-text-secondary uppercase tracking-wider mb-2'>Quests</label>
        <ToggleGroup
          ariaLabel='Quest count'
          data-testid='questline-quest-count'
          options={questCountOptions}
          value={String(questCount)}
          onChange={(value) => {
            onQuestCountChange(Number(value))
          }}
          disabled={disabled}
        />
        <p className='mt-1 text-xs text-text-tertiary'>1 quest opens the simple quest dialog; quests are randomized</p>
      </div>
    </div>
  )
}
