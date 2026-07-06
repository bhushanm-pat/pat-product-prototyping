/**
 * CommunicationPrefsSection
 *
 * Toggle switches for communication preferences (email, push, SMS).
 * Matches native PlayFame SettingsScreen CommunicationPrefsSection component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/CommunicationPrefsSection/
 */

import { useState, useCallback } from 'react'
import { CommPrefsItem } from './CommPrefsItem'
import { m as MotionEl } from 'motion/react'

export interface CommunicationPreferences {
  email: boolean
  push: boolean
  sms: boolean
}

export interface CommunicationPrefsSectionProps {
  /** Initial preference values */
  initialValues?: CommunicationPreferences
  /** Callback when save is clicked */
  onSave?: (values: CommunicationPreferences) => void
}

const DEFAULT_PREFS: CommunicationPreferences = {
  email: true,
  push: true,
  sms: false,
}

/**
 * Renders the Communication Prefs Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CommunicationPrefsSection({ initialValues = DEFAULT_PREFS, onSave }: CommunicationPrefsSectionProps) {
  const [values, setValues] = useState<CommunicationPreferences>(initialValues)
  const [isSaving, setIsSaving] = useState(false)

  // Check if values have changed from initial
  const hasChanges =
    values.email !== initialValues.email || values.push !== initialValues.push || values.sms !== initialValues.sms

  const handleToggle = useCallback((key: keyof CommunicationPreferences) => {
    return (value: boolean) => {
      setValues((prev) => ({ ...prev, [key]: value }))
    }
  }, [])

  const handleSave = () => {
    setIsSaving(true)
    onSave?.(values)
    setIsSaving(false)
  }

  const isSaveDisabled = isSaving || !hasChanges

  return (
    <div className='comm-prefs-section'>
      <CommPrefsItem label='Email' value={values.email} disabled={isSaving} onValueChange={handleToggle('email')} />
      <CommPrefsItem
        label='Push Notifications'
        value={values.push}
        disabled={isSaving}
        onValueChange={handleToggle('push')}
      />
      <CommPrefsItem label='SMS' value={values.sms} disabled={isSaving} onValueChange={handleToggle('sms')} />

      <MotionEl.button
        data-testid='communication-prefs-section-save'
        type='button'
        className='comm-prefs-section__save-btn'
        disabled={isSaveDisabled}
        onClick={handleSave}
      >
        {isSaving ? 'Saving...' : 'Save'}
      </MotionEl.button>
    </div>
  )
}
