import { m as MotionEl } from 'motion/react'

/**
 * CommPrefsItem
 *
 * Individual toggle row for communication preference.
 * Matches native PlayFame CommunicationPrefsSection CommPrefsItem component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/CommunicationPrefsSection/
 */

export interface CommPrefsItemProps {
  /** Label text for the preference */
  label: string
  /** Current toggle value */
  value: boolean
  /** Whether the toggle is disabled */
  disabled?: boolean
  /** Callback when toggle changes */
  onValueChange: (value: boolean) => void
}

/**
 * Renders the Comm Prefs Item mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CommPrefsItem({ label, value, disabled = false, onValueChange }: CommPrefsItemProps) {
  const handleToggle = () => {
    if (!disabled) {
      onValueChange(!value)
    }
  }

  return (
    <div className='comm-prefs-item'>
      <span className='comm-prefs-item__label'>{label}</span>
      <MotionEl.button
        data-testid='comm-prefs-item-toggle'
        type='button'
        role='switch'
        aria-checked={value}
        aria-label={label}
        disabled={disabled}
        className={`comm-prefs-item__toggle ${value ? 'comm-prefs-item__toggle--active' : ''}`}
        onClick={handleToggle}
      >
        <div className='comm-prefs-item__toggle-knob' />
      </MotionEl.button>
    </div>
  )
}
