/**
 * ChangePasswordSection
 *
 * Password change form with old password, new password, and confirm fields.
 * Matches native PlayFame SettingsScreen ChangePassword component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/ChangePassword/
 */

import { useState, useCallback, type ChangeEvent, type SyntheticEvent } from 'react'
import { m as MotionEl } from 'motion/react'

interface PasswordFormValues {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

interface FormErrors {
  oldPassword?: string
  newPassword?: string
  confirmPassword?: string
}

export interface ChangePasswordSectionProps {
  /** Callback when password update is submitted */
  onSubmit?: (oldPassword: string, newPassword: string) => Promise<void>
  /** Optional test id for the form element. */
  'data-testid'?: string
}

const MIN_PASSWORD_LENGTH = 8

function validatePassword(password: string): string | undefined {
  if (!password) return 'Required'
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${String(MIN_PASSWORD_LENGTH)} characters`
  }
  return undefined
}

/**
 * Renders the Change Password Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ChangePasswordSection({
  onSubmit,
  'data-testid': dataTestId = 'change-password-section-form',
}: ChangePasswordSectionProps) {
  const [values, setValues] = useState<PasswordFormValues>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [touched, setTouched] = useState<Record<keyof PasswordFormValues, boolean>>({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = useCallback((formValues: PasswordFormValues): FormErrors => {
    const newErrors: FormErrors = {}

    const oldPasswordError = validatePassword(formValues.oldPassword)
    if (oldPasswordError !== undefined) {
      newErrors.oldPassword = oldPasswordError
    }

    if (!formValues.newPassword) {
      newErrors.newPassword = 'Required'
    } else if (formValues.oldPassword === formValues.newPassword) {
      newErrors.newPassword = 'New password cannot be the same as old password'
    } else {
      const newPasswordError = validatePassword(formValues.newPassword)
      if (newPasswordError !== undefined) {
        newErrors.newPassword = newPasswordError
      }
    }

    if (!formValues.confirmPassword) {
      newErrors.confirmPassword = 'Required'
    } else if (formValues.newPassword !== formValues.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    return newErrors
  }, [])

  const handleChange = useCallback(
    (field: keyof PasswordFormValues) => (e: ChangeEvent<HTMLInputElement>) => {
      const newValues = { ...values, [field]: e.target.value }
      setValues(newValues)

      // Re-validate on change if field was touched
      if (touched[field]) {
        setErrors(validate(newValues))
      }
    },
    [values, touched, validate],
  )

  const handleBlur = useCallback(
    (field: keyof PasswordFormValues) => () => {
      setTouched((prev) => ({ ...prev, [field]: true }))
      setErrors(validate(values))
    },
    [values, validate],
  )

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault()

    // Touch all fields
    setTouched({ oldPassword: true, newPassword: true, confirmPassword: true })

    // Validate
    const formErrors = validate(values)
    setErrors(formErrors)

    // Check if valid
    if (Object.keys(formErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await onSubmit?.(values.oldPassword, values.newPassword)
      // Reset form on success
      setValues({ oldPassword: '', newPassword: '', confirmPassword: '' })
      setTouched({ oldPassword: false, newPassword: false, confirmPassword: false })
      setErrors({})
    } finally {
      setIsSubmitting(false)
    }
  }

  const isDisabled = isSubmitting || !values.oldPassword || !values.newPassword || !values.confirmPassword

  return (
    <form
      data-testid={dataTestId}
      className='change-password-section'
      onSubmit={(e) => {
        void handleSubmit(e)
      }}
    >
      <div className='change-password-section__input-container'>
        <MotionEl.input
          type='password'
          placeholder='Old Password'
          value={values.oldPassword}
          onChange={handleChange('oldPassword')}
          onBlur={handleBlur('oldPassword')}
          className={`change-password-section__input ${touched.oldPassword && errors.oldPassword ? 'change-password-section__input--error' : ''}`}
          autoComplete='current-password'
        />
        {touched.oldPassword && errors.oldPassword && (
          <div className='change-password-section__error'>{errors.oldPassword}</div>
        )}
      </div>

      <div className='change-password-section__input-container'>
        <MotionEl.input
          type='password'
          placeholder='New Password'
          value={values.newPassword}
          onChange={handleChange('newPassword')}
          onBlur={handleBlur('newPassword')}
          className={`change-password-section__input ${touched.newPassword && errors.newPassword ? 'change-password-section__input--error' : ''}`}
          autoComplete='new-password'
        />
        {touched.newPassword && errors.newPassword && (
          <div className='change-password-section__error'>{errors.newPassword}</div>
        )}
      </div>

      <div className='change-password-section__input-container'>
        <MotionEl.input
          type='password'
          placeholder='Confirm New Password'
          value={values.confirmPassword}
          onChange={handleChange('confirmPassword')}
          onBlur={handleBlur('confirmPassword')}
          className={`change-password-section__input ${touched.confirmPassword && errors.confirmPassword ? 'change-password-section__input--error' : ''}`}
          autoComplete='new-password'
        />
        {touched.confirmPassword && errors.confirmPassword && (
          <div className='change-password-section__error'>{errors.confirmPassword}</div>
        )}
      </div>

      <MotionEl.button type='submit' className='change-password-section__btn' disabled={isDisabled}>
        {isSubmitting ? 'Updating...' : 'Update Password'}
      </MotionEl.button>
    </form>
  )
}
