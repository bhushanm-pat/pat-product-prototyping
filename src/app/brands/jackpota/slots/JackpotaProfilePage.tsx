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
import { PlayerIdentityCard } from '@/app/components/profile-gamification'
import { ProfileTabs } from '@/app/components/profile/ProfileTabs/ProfileTabs'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import { waitForMockProfileSave } from '@/app/utils/profile/mockProfileSave'
import { logger } from '@/shared/logger'

import { JackpotaPageLayout } from './JackpotaLayout'

const JACKPOTA_USER: {
  accountId: string
  personalInfo: PersonalInfo
  communicationPrefs: CommunicationPreferences
} = {
  accountId: 'jackpota/jp-24680',
  personalInfo: {
    firstName: 'Jordan',
    lastName: 'Blake',
    email: 'jordan.blake@example.com',
    dateOfBirth: '01/15/1990',
    phone: '+1 (619) 555-0137',
    address: '777 Jackpot Ave',
    city: 'Las Vegas',
    state: 'NV',
    zipCode: '89109',
    country: 'United States',
  },
  communicationPrefs: { email: true, push: true, sms: false },
}

function JackpotaProfilePanel({
  title,
  description,
  rows,
}: {
  title: string
  description: string
  rows?: Array<{ label: string; value: string }>
}) {
  return (
    <div className='jackpota-profile-panel'>
      <p className='jackpota-profile-panel__title'>{title}</p>
      <p className='jackpota-profile-panel__description'>{description}</p>
      {rows && (
        <div className='jackpota-profile-panel__rows'>
          {rows.map((row) => (
            <div key={row.label} className='jackpota-profile-panel__row'>
              <span className='jackpota-profile-panel__label'>{row.label}</span>
              <span className='jackpota-profile-panel__value'>{row.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Renders the Jackpota Profile Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaProfilePage() {
  const handleSavePrefs = (prefs: CommunicationPreferences) => {
    logger.warn('Saving Jackpota preferences:', prefs)
    void waitForMockProfileSave()
  }

  const handleChangePassword = async (oldPassword: string, newPassword: string): Promise<void> => {
    void oldPassword
    void newPassword
    logger.warn('Changing Jackpota password:', { oldPassword: '***', newPassword: '***' })
    await waitForMockProfileSave()
  }

  return (
    <JackpotaPageLayout title='My Profile' showBack>
      <div className='profile-page jackpota-profile-page'>
        <ProfileTabs
          tabs={[
            {
              id: 'me',
              label: 'Me',
              panel: (
                <div className='profile-page__me-panel'>
                  <PlayerIdentityCard />
                </div>
              ),
            },
            {
              id: 'account',
              label: 'Account',
              panel: (
                <div className='profile-page__account-panel'>
                  <ProfileSection openable={false}>
                    <AccountIDSection accountId={JACKPOTA_USER.accountId} />
                  </ProfileSection>
                  <ProfileSection title='Personal Information'>
                    <PersonalInfoSection info={JACKPOTA_USER.personalInfo} isFullMode />
                  </ProfileSection>
                  <ProfileSection title='Social Accounts'>
                    <JackpotaProfilePanel
                      title='No social accounts linked'
                      description='Connect Google, Facebook, or Apple to make sign-in faster when social linking is available.'
                      rows={[
                        { label: 'Google', value: 'Not linked' },
                        { label: 'Facebook', value: 'Not linked' },
                        { label: 'Apple', value: 'Not linked' },
                      ]}
                    />
                  </ProfileSection>
                  <ProfileSection
                    title='Verification Status'
                    rightIcon={<span className='jackpota-profile-page__pill'>Needed</span>}
                  >
                    <JackpotaProfilePanel
                      title='Verification needed'
                      description='Identity verification is required before redeeming SC prizes.'
                      rows={[
                        { label: 'Identity', value: 'Pending' },
                        { label: 'Address', value: 'Pending' },
                      ]}
                    />
                  </ProfileSection>
                  <ProfileSection title='Payment Method Verification'>
                    <JackpotaProfilePanel
                      title='No payment method verified'
                      description='Add and verify a redeem method before requesting prize redemption.'
                      rows={[
                        { label: 'ACH', value: 'Not verified' },
                        { label: 'Card', value: 'Not verified' },
                      ]}
                    />
                  </ProfileSection>
                  <ProfileSection title='Change Password'>
                    <ChangePasswordSection
                      data-testid='jackpota-profile-change-password'
                      onSubmit={handleChangePassword}
                    />
                  </ProfileSection>
                  <ProfileSection title='Document Upload'>
                    <JackpotaProfilePanel
                      title='Documents pending'
                      description='Upload identity and address documents to complete your redemption checks.'
                      rows={[
                        { label: 'Proof of Identity', value: 'Not uploaded' },
                        { label: 'Proof of Address', value: 'Not uploaded' },
                      ]}
                    />
                  </ProfileSection>
                  <ProfileSection title='Communication Preferences'>
                    <CommunicationPrefsSection
                      initialValues={JACKPOTA_USER.communicationPrefs}
                      onSave={handleSavePrefs}
                    />
                  </ProfileSection>
                </div>
              ),
            },
          ]}
        />
      </div>
    </JackpotaPageLayout>
  )
}

export default JackpotaProfilePage
