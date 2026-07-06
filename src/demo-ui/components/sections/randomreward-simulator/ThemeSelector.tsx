/**
 * ThemeSelector Component
 *
 * Selector for random reward theme when creating new rewards.
 */

import React from 'react'
import { Select } from '@/demo-ui/components/ui/forms/Select'
import type { RandomRewardTheme } from '@/app/randomreward-simulator'

interface ThemeSelectorProps {
  /** Currently selected theme */
  theme: RandomRewardTheme
  /** Callback when theme changes */
  onThemeChange: (theme: RandomRewardTheme) => void
  /** Whether the selector is disabled */
  disabled?: boolean
}

/** Theme options for the select */
const THEME_OPTIONS = [
  { value: 'default', label: 'Wheel of Fortune' },
  { value: 'loyalty_wheel', label: 'Loyalty Wheel' },
  { value: 'playfame_birthday', label: 'Birthday Bonus' },
  { value: 'figma_wheel', label: 'Figma Wheel' },
]

/**
 * Renders the Theme Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ theme, onThemeChange, disabled = false }) => {
  const handleChange = (value: string) => {
    onThemeChange(value as RandomRewardTheme)
  }

  return (
    <div className='space-y-2'>
      <Select
        label='Theme'
        value={theme}
        onChange={handleChange}
        options={THEME_OPTIONS}
        disabled={disabled}
        data-testid='random-reward-theme-select'
      />
    </div>
  )
}
