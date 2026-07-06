import React, { useState } from 'react'
import {
  Card,
  CardHeader,
  CardContent,
  ModelBadge,
  CardTitle,
  Input,
  Select,
  Checkbox,
  Button,
} from '@/backoffice/components/ui'
import {
  useBoAccountNavigation,
  GENERAL_INFO_SUB_TABS,
  type GeneralInfoSubTab,
} from '@/backoffice/stores/boAccountNavigationStore'
import { syncAccountBackofficeUrl } from '@/backoffice/lib/backofficeShareUrl'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import { containsBadWord } from '@/shared/utils/badWords'
import {
  ACCOUNT_MODE_OPTIONS,
  ACCOUNT_STATUS_OPTIONS,
  buildAccountOverviewFormData,
  buildAccountSignupData,
  formatAccountBirthday,
  formatAccountSignupData,
  getAccountKycStatusBadge,
  getInvitedByDisplayData,
} from '@/backoffice/components/pages/account/accountGeneralInfoViewModel'
import { AccountSubTabRail } from './subtabs/AccountSubTabRail'
import { AddressSubTab } from './subtabs/AddressSubTab'
import { InvitesSubTab } from './subtabs/InvitesSubTab'
import { LinkedAccountsSubTab } from './subtabs/LinkedAccountsSubTab'

/**
 * Renders the Account General Info Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountGeneralInfoPage: React.FC = () => {
  const { generalInfoSubTab, setGeneralInfoSubTab } = useBoAccountNavigation()

  return (
    <div className='flex flex-col gap-6'>
      <AccountSubTabRail
        activeTab={generalInfoSubTab}
        ariaLabel='General info sections'
        onSelect={(tab) => {
          setGeneralInfoSubTab(tab)
          syncAccountBackofficeUrl('GeneralInfo', { generalInfoSubTab: tab })
        }}
        tabs={GENERAL_INFO_SUB_TABS}
        testId='account-general-info-page-general-info-sub-tab'
      />

      <SubTabContent tab={generalInfoSubTab} />
    </div>
  )
}

const SubTabContent: React.FC<{ tab: GeneralInfoSubTab }> = ({ tab }) => {
  switch (tab) {
    case 'Overview':
      return <OverviewSubTab />
    case 'Address':
      return <AddressSubTab />
    case 'SignUpInfo':
      return <SignUpInfoSubTab />
    case 'Invites':
      return <InvitesSubTab />
    case 'InvitedBy':
      return <InvitedBySubTab />
    case 'LinkedAccounts':
      return <LinkedAccountsSubTab />
    default:
      return (
        <div className='flex items-center justify-center p-8 text-bo-text-secondary'>
          <p>Unknown sub-tab: {tab}</p>
        </div>
      )
  }
}

const NICKNAME_ALLOWED_CHARS = /^[a-zA-ZäöüÄÖÜßñÑ0-9][a-zA-ZäöüÄÖÜßñÑ0-9_ -]*[a-zA-ZäöüÄÖÜßñÑ0-9]$/
const DOUBLE_WHITESPACE = /\s{2,}/

function validateNickname(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return 'Nickname is required.'
  if (trimmed.length < 3 || trimmed.length > 20) return 'Nickname must be between 3 and 20 characters.'
  if (DOUBLE_WHITESPACE.test(trimmed)) return 'Nickname must not contain consecutive spaces.'
  if (!NICKNAME_ALLOWED_CHARS.test(trimmed))
    return 'Use only letters, numbers, underscores, hyphens, and single spaces.'
  if (containsBadWord(trimmed)) return 'Nickname contains a prohibited word.'
  return null
}

const OverviewSubTab: React.FC = () => {
  const profile = mockAccountData.profile
  const kyc = mockAccountData.kycOverview

  const [nicknameValue, setNicknameValue] = useState(profile.nickname)
  const [nicknameError, setNicknameError] = useState<string | null>(null)
  const [nicknameSaved, setNicknameSaved] = useState(false)

  const nicknameChanged = nicknameValue !== profile.nickname

  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setNicknameValue(val)
    setNicknameSaved(false)
    const error = validateNickname(val)
    setNicknameError(error)
  }

  const handleUpdate = () => {
    const error = validateNickname(nicknameValue)
    if (error) {
      setNicknameError(error)
      return
    }
    setNicknameSaved(true)
    setNicknameError(null)
  }

  const formData = buildAccountOverviewFormData(profile, kyc)
  const birthdayFormatted = formatAccountBirthday(formData.birthday)

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>📜 Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-6'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='Hash' value={formData.hash} disabled />
            <Input label='Customer Id' value={formData.customerId} disabled />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='Fraud Score' value={String(formData.lastFraudScore)} disabled />
            <Input label='Currency' value={formData.currency} disabled />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium text-bo-text-secondary'>KYC Status</label>
            <div className='py-1'>
              <ModelBadge badge={getAccountKycStatusBadge(formData.kycStatus)} />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Select label='Status *' options={ACCOUNT_STATUS_OPTIONS} value={formData.status} disabled />
            <div className='flex flex-col gap-1.5'>
              <Select label='Mode *' options={ACCOUNT_MODE_OPTIONS} value={formData.mode} disabled />
              <span className='text-xs text-bo-text-muted'>Default, Gold (blacklist), Sweepstake, etc.</span>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='First Name' value={formData.firstName} disabled />
            <Input label='Last Name' value={formData.lastName} disabled />
          </div>

          <Input
            label='Nickname'
            value={nicknameValue}
            onChange={handleNicknameChange}
            placeholder='Enter nickname'
            maxLength={20}
            error={nicknameError ?? undefined}
            hint={
              nicknameSaved && !nicknameError
                ? undefined
                : '3–20 characters. Letters, numbers, underscores, hyphens, and single spaces. Must start and end with a letter or number.'
            }
          />
          {nicknameSaved && !nicknameError && (
            <span className='text-xs text-bo-success font-medium -mt-4'>Nickname updated successfully.</span>
          )}

          <Input
            label='Contact Email *'
            type='email'
            value={formData.contactEmail}
            placeholder='you@example.com'
            readOnly
          />

          <div className='flex flex-col gap-1.5'>
            <Input label='Phone' type='tel' value={formData.phoneNumber} readOnly />
            <span className='text-xs text-bo-success font-medium'>Verified</span>
          </div>

          <Input label='Login Email' type='email' value={formData.authEmail} disabled />

          <Input label='Date of Birth' value={birthdayFormatted} disabled />

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium text-bo-text-secondary'>Options</label>
            <div className='flex flex-col gap-2'>
              <Checkbox label='Email Verified' checked={formData.emailVerified} disabled />
              <Checkbox label='Elite Account' checked={formData.vipProfileEnabled} disabled />
              {formData.internal && <Checkbox label='Internal Account' checked={formData.internal} disabled />}
            </div>
          </div>

          <div className='flex justify-end pt-4 border-t border-bo-border-default'>
            <Button
              data-testid='account-general-info-page-update'
              variant='primary'
              disabled={!nicknameChanged || !!nicknameError}
              onClick={handleUpdate}
            >
              Update
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const SignUpInfoSubTab: React.FC = () => {
  const profile = mockAccountData.profile

  const signupData = formatAccountSignupData(buildAccountSignupData(profile))

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>🗺️ SignUp Info</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Registered At</span>
            <span className='text-sm text-bo-text-primary'>{signupData.registeredAtFormatted}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Registration IP</span>
            <span className='text-sm text-bo-text-primary font-mono'>{signupData.registrationIp}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Registration Country</span>
            <span className='text-sm text-bo-text-primary'>{signupData.registrationCountry}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Device</span>
            <span className='text-sm text-bo-text-primary'>{signupData.registrationDevice}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Platform</span>
            <span className='text-sm text-bo-text-primary'>{signupData.registrationPlatform}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Source</span>
            <span className='text-sm text-bo-text-primary'>{signupData.registrationSource}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>UTM Source</span>
            <span className='text-sm text-bo-text-primary'>{'-'}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>UTM Medium</span>
            <span className='text-sm text-bo-text-primary'>{'-'}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>UTM Campaign</span>
            <span className='text-sm text-bo-text-primary'>{'-'}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Referral Code</span>
            <span className='text-sm text-bo-text-primary font-mono'>{signupData.referralCode || '-'}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Promo Code Used</span>
            <span className='text-sm text-bo-text-primary'>{'None'}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>First Purchase</span>
            <span className='text-sm text-bo-text-primary'>{signupData.firstPurchaseFormatted}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const InvitedBySubTab: React.FC = () => {
  const profile = mockAccountData.profile
  const invitedBy = getInvitedByDisplayData(profile.referredBy)

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>✋ Invited By</CardTitle>
      </CardHeader>
      <CardContent>
        {invitedBy ? (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Account ID</span>
              <span className='text-sm text-bo-text-primary font-mono'>{invitedBy.accountId}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Email</span>
              <span className='text-sm text-bo-text-primary'>{invitedBy.email}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Display Name</span>
              <span className='text-sm text-bo-text-primary'>{invitedBy.displayName}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Invited On</span>
              <span className='text-sm text-bo-text-primary'>{invitedBy.invitedAtFormatted}</span>
            </div>
          </div>
        ) : (
          <div className='flex flex-col items-center justify-center py-8 text-center'>
            <p className='text-sm text-bo-text-secondary'>This account was not invited by anyone.</p>
            <p className='text-xs text-bo-text-muted mt-1'>The user registered organically without a referral.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
