import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { CommPrefsItem } from '@/app/components/profile/CommunicationPrefsSection/CommPrefsItem'
import { m as MotionEl } from 'motion/react'
import { useEffect, useState } from 'react'

/** Inline communication-preferences editor with save button. */
export function AccountCommunicationPreferencesSection({
  initialValues,
  onSave,
}: {
  initialValues: CommunicationPreferences
  onSave: (values: CommunicationPreferences) => void
}) {
  const [values, setValues] = useState<CommunicationPreferences>(initialValues)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setValues(initialValues)
  }, [initialValues])

  const hasChanges =
    values.email !== initialValues.email || values.push !== initialValues.push || values.sms !== initialValues.sms

  const handleToggle = (key: keyof CommunicationPreferences) => {
    return (value: boolean) => {
      setValues((previous) => ({ ...previous, [key]: value }))
    }
  }

  const handleSave = () => {
    if (!hasChanges || isSaving) {
      return
    }

    setIsSaving(true)
    onSave(values)
    setIsSaving(false)
  }

  return (
    <form
      data-testid='account-communication-preferences-section-form'
      className='comm-prefs-section'
      onSubmit={(event) => {
        event.preventDefault()
        handleSave()
      }}
    >
      <CommPrefsItem label='Email' value={values.email} disabled={isSaving} onValueChange={handleToggle('email')} />
      <CommPrefsItem label='SMS' value={values.sms} disabled={isSaving} onValueChange={handleToggle('sms')} />
      <CommPrefsItem label='Calls' value={values.push} disabled={isSaving} onValueChange={handleToggle('push')} />

      <MotionEl.button type='submit' className='comm-prefs-section__save-btn' disabled={isSaving || !hasChanges}>
        {isSaving ? 'Saving...' : 'Save'}
      </MotionEl.button>
    </form>
  )
}
