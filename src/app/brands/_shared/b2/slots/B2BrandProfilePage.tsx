import { useBrand } from '@/app/brands'
import { AccountIDSection } from '@/app/components/profile/AccountIDSection/AccountIDSection'
import { ChangePasswordSection } from '@/app/components/profile/ChangePasswordSection/ChangePasswordSection'
import { CommunicationPrefsSection } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { PersonalInfoSection } from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'
import { PlayerIdentityCard } from '@/app/components/profile-gamification'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import { ProfileTabs } from '@/app/components/profile/ProfileTabs/ProfileTabs'
import { waitForMockProfileSave } from '@/app/utils/profile/mockProfileSave'
import { logger } from '@/shared/logger'
import { B2BrandPageLayout } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

interface B2BrandProfilePanelProps {
  title: string
  description: string
  rows?: Array<{ label: string; value: string }>
}

function B2BrandProfilePanel({ title, description, rows }: B2BrandProfilePanelProps) {
  return (
    <div className='b2-brand-profile-panel'>
      <p className='b2-brand-profile-panel__title'>{title}</p>
      <p className='b2-brand-profile-panel__description'>{description}</p>
      {rows && (
        <div className='b2-brand-profile-panel__rows'>
          {rows.map((row) => (
            <div key={row.label} className='b2-brand-profile-panel__row'>
              <span className='b2-brand-profile-panel__label'>{row.label}</span>
              <span className='b2-brand-profile-panel__value'>{row.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Shared B2 profile page slot.
 */
export function B2BrandProfilePage({ config }: { config: B2BrandLayoutConfig }) {
  const brand = useBrand()

  const handleSavePrefs = (prefs: typeof config.profile.communicationPrefs) => {
    logger.warn(`Saving ${brand.label} preferences:`, prefs)
    void waitForMockProfileSave()
  }

  const handleChangePassword = async (oldPassword: string, newPassword: string): Promise<void> => {
    void oldPassword
    void newPassword
    logger.warn(`Changing ${brand.label} password:`, { oldPassword: '***', newPassword: '***' })
    await waitForMockProfileSave()
  }

  return (
    <B2BrandPageLayout config={config} title='My Profile' showBack>
      <div className='profile-page b2-brand-profile-page'>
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
                  <ProfileSection openable={false} className='b2-brand-profile-page__account'>
                    <AccountIDSection accountId={config.profile.accountId} />
                  </ProfileSection>
                  <ProfileSection title='Personal Information'>
                    <PersonalInfoSection info={config.profile.personalInfo} isFullMode={true} />
                  </ProfileSection>
                  <ProfileSection title='Social Accounts'>
                    <B2BrandProfilePanel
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
                    rightIcon={<span className='b2-brand-profile-page__pill'>Needed</span>}
                  >
                    <B2BrandProfilePanel
                      title='Verification needed'
                      description='Identity verification is required before redeeming SC prizes.'
                      rows={[
                        { label: 'Identity', value: 'Pending' },
                        { label: 'Address', value: 'Pending' },
                      ]}
                    />
                  </ProfileSection>
                  <ProfileSection title='Payment Method Verification'>
                    <B2BrandProfilePanel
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
                      data-testid={`${config.testIdPrefix}-profile-change-password`}
                      onSubmit={handleChangePassword}
                    />
                  </ProfileSection>
                  <ProfileSection title='Document Upload'>
                    <B2BrandProfilePanel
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
                      initialValues={config.profile.communicationPrefs}
                      onSave={handleSavePrefs}
                    />
                  </ProfileSection>
                </div>
              ),
            },
          ]}
        />
      </div>
    </B2BrandPageLayout>
  )
}
