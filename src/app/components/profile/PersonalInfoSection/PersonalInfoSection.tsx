import { m as MotionEl } from 'motion/react'

/**
 * PersonalInfoSection
 *
 * Displays user personal information in read-only format.
 * In native app this is a form, but for mock we display static values.
 * Matches native PlayFame SettingsScreen PersonalInfoSection component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/PersonalInfoSection/
 */

export interface PersonalInfo {
  firstName: string
  lastName: string
  email: string
  dateOfBirth?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
}

export interface PersonalInfoSectionProps {
  /** User personal information */
  info: PersonalInfo
  /** Whether the form is in full mode (showing all fields) */
  isFullMode?: boolean
  /** Callback when contact support is clicked */
  onContactSupport?: () => void
}

/**
 * Renders the Personal Info Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PersonalInfoSection({ info, isFullMode = true, onContactSupport }: PersonalInfoSectionProps) {
  const fields = [
    { label: 'First Name', value: info.firstName },
    { label: 'Last Name', value: info.lastName },
    { label: 'Email', value: info.email },
    ...(info.dateOfBirth ? [{ label: 'Date of Birth', value: info.dateOfBirth }] : []),
    ...(info.phone ? [{ label: 'Phone', value: info.phone }] : []),
    ...(isFullMode
      ? [
          ...(info.address ? [{ label: 'Address', value: info.address }] : []),
          ...(info.city ? [{ label: 'City', value: info.city }] : []),
          ...(info.state ? [{ label: 'State', value: info.state }] : []),
          ...(info.zipCode ? [{ label: 'ZIP Code', value: info.zipCode }] : []),
          ...(info.country ? [{ label: 'Country', value: info.country }] : []),
        ]
      : []),
  ]

  return (
    <div className='personal-info-section'>
      {fields.map((field) => (
        <div key={field.label} className='personal-info-section__row'>
          <span className='personal-info-section__label'>{field.label}</span>
          <span className='personal-info-section__value'>{field.value || '-'}</span>
        </div>
      ))}

      {isFullMode && (
        <>
          <p className='personal-info-section__footer-text'>
            To change your personal information, please contact customer support.
          </p>
          <MotionEl.button
            data-testid='personal-info-section-contact-support'
            type='button'
            className='personal-info-section__btn'
            onClick={onContactSupport}
          >
            Contact Customer Support
          </MotionEl.button>
        </>
      )}
    </div>
  )
}
