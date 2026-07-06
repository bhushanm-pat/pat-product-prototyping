import { AccountIDSection } from '@/app/components/profile/AccountIDSection/AccountIDSection'
import { ChangePasswordSection } from '@/app/components/profile/ChangePasswordSection/ChangePasswordSection'
import {
  CommunicationPrefsSection,
  type CommunicationPreferences,
} from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import {
  PersonalInfoSection,
  type PersonalInfo,
} from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import { waitForMockProfileSave } from '@/app/utils/profile/mockProfileSave'
import { logger } from '@/shared/logger'

import { PlayFamePageShell } from './PlayFamePageShell'

const PLAYFAME_USER: {
  accountId: string
  personalInfo: PersonalInfo
  communicationPrefs: CommunicationPreferences
  isOAuthUser: boolean
} = {
  accountId: 'playfame/demo-user-12345',
  personalInfo: {
    firstName: 'Demo',
    lastName: 'User',
    email: 'demo@playfame.com',
    dateOfBirth: '01/15/1990',
    phone: '+1 (555) 123-4567',
    address: '123 Demo Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    country: 'United States',
  },
  communicationPrefs: { email: true, push: true, sms: false },
  isOAuthUser: false,
}

/**
 * PlayFame logged-in profile/settings baseline.
 *
 * @returns PlayFame profile page slot content
 *
 * @example
 * ```tsx
 * <PlayFameProfilePage />
 * ```
 */
export function PlayFameProfilePage() {
  const handleContactSupport = () => {
    logger.warn('Contact support clicked')
  }

  const handleSavePrefs = (prefs: CommunicationPreferences) => {
    logger.warn('Saving preferences:', prefs)
    void waitForMockProfileSave()
  }

  const handleChangePassword = async (oldPassword: string, newPassword: string): Promise<void> => {
    void oldPassword
    void newPassword
    logger.warn('Changing password:', { oldPassword: '***', newPassword: '***' })
    await waitForMockProfileSave()
  }

  return (
    <PlayFamePageShell title='My Profile' showBack playfameHeader='title'>
      <div className='profile-page'>
        <ProfileSection openable={false}>
          <AccountIDSection accountId={PLAYFAME_USER.accountId} />
        </ProfileSection>

        <ProfileSection title='Personal Information'>
          <PersonalInfoSection
            info={PLAYFAME_USER.personalInfo}
            isFullMode={true}
            onContactSupport={handleContactSupport}
          />
        </ProfileSection>

        <ProfileSection title='Communication Preferences'>
          <CommunicationPrefsSection initialValues={PLAYFAME_USER.communicationPrefs} onSave={handleSavePrefs} />
        </ProfileSection>

        {!PLAYFAME_USER.isOAuthUser && (
          <ProfileSection title='Change Password'>
            <ChangePasswordSection data-testid='profile-page-change-password' onSubmit={handleChangePassword} />
          </ProfileSection>
        )}
      </div>
    </PlayFamePageShell>
  )
}

export default PlayFameProfilePage
