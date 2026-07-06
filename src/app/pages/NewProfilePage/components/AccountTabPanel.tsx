import { AccountIDSection } from '@/app/components/profile/AccountIDSection/AccountIDSection'
import { ChangePasswordSection } from '@/app/components/profile/ChangePasswordSection/ChangePasswordSection'
import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import { useBrandId } from '@/app/brands'
import { useCallback, useRef, useState, type ChangeEvent, type RefObject } from 'react'
import type {
  AccountTargetSection,
  ComplianceProgress,
  VerificationStatus,
} from '@/app/pages/NewProfilePage/lib/profileLogic'
import {
  MAX_DOCUMENT_UPLOADS,
  getMockNewProfileUser,
  type BlockedUser,
} from '@/app/pages/NewProfilePage/components/profileTypes'
import { AccountCommunicationPreferencesSection } from '@/app/pages/NewProfilePage/components/AccountCommunicationPreferencesSection'
import {
  BlockedUsersSection,
  DocumentUploadSection,
  PaymentMethodVerificationSection,
  PersonalInformationAccountSection,
  SocialConnectSection,
  VerificationStatusSection,
} from '@/app/pages/NewProfilePage/components/AccountTabPanel.sections'

export interface AccountTabPanelProps {
  complianceProgress: ComplianceProgress
  onComplianceProgressChange: (next: ComplianceProgress) => void
  communicationPrefs: CommunicationPreferences
  onCommunicationPrefsChange: (next: CommunicationPreferences) => void
  blockedUsers: BlockedUser[]
  onUnblock: (userId: string) => void
  accountSectionRef: RefObject<Record<AccountTargetSection, HTMLDivElement | null>>
}

/** Renders the "Account" tab panel with verification, payment, documents, password, and prefs. */
export function AccountTabPanel({
  complianceProgress,
  onComplianceProgressChange,
  communicationPrefs,
  onCommunicationPrefsChange,
  blockedUsers,
  onUnblock,
  accountSectionRef,
}: AccountTabPanelProps) {
  const brandId = useBrandId()
  const user = getMockNewProfileUser(brandId)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')
  const [socialConnections, setSocialConnections] = useState({ google: false, apple: false })
  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([])

  const uploadInputRef = useRef<HTMLInputElement | null>(null)

  const updateVerificationStatus = (
    key: 'idVerification' | 'addressVerification' | 'paymentMethodVerification',
    value: VerificationStatus,
  ) => {
    onComplianceProgressChange({
      ...complianceProgress,
      [key]: value,
    })
  }

  const handleDocumentUpload = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? [])
      if (files.length === 0) {
        return
      }

      setUploadedDocuments((previous) => {
        const fileNames = files.map((file) => file.name)
        const next = [...fileNames, ...previous]
        const deduplicated = Array.from(new Set(next))
        return deduplicated.slice(0, MAX_DOCUMENT_UPLOADS)
      })
      onComplianceProgressChange({
        ...complianceProgress,
        documentUpload: 'uploaded',
      })
      event.currentTarget.value = ''
    },
    [complianceProgress, onComplianceProgressChange],
  )

  return (
    <section
      data-testid='account-tab-panel-tabpanel'
      id='new-profile-panel-account'
      role='tabpanel'
      aria-labelledby='new-profile-tab-account'
    >
      <div className='new-profile-account-layout'>
        <div className='new-profile-account-column'>
          <ProfileSection openable={false}>
            <AccountIDSection accountId={user.accountId} />
          </ProfileSection>

          <div
            ref={(node) => {
              accountSectionRef.current['personal-information'] = node
            }}
          >
            <PersonalInformationAccountSection
              personalInfo={user.personalInfo}
              addressVerification={complianceProgress.addressVerification}
              onUpdateVerificationStatus={updateVerificationStatus}
            />
          </div>

          <div
            ref={(node) => {
              accountSectionRef.current['verification-status'] = node
            }}
          >
            <VerificationStatusSection
              complianceProgress={complianceProgress}
              onUpdateVerificationStatus={updateVerificationStatus}
            />
          </div>

          <SocialConnectSection
            socialConnections={socialConnections}
            onToggleGoogle={() => {
              setSocialConnections((previous) => ({
                ...previous,
                google: !previous.google,
              }))
            }}
            onToggleApple={() => {
              setSocialConnections((previous) => ({
                ...previous,
                apple: !previous.apple,
              }))
            }}
          />
        </div>

        <div className='new-profile-account-column'>
          <div
            ref={(node) => {
              accountSectionRef.current['payment-method-verification'] = node
            }}
          >
            <PaymentMethodVerificationSection
              selectedPaymentMethod={selectedPaymentMethod}
              paymentMethodVerification={complianceProgress.paymentMethodVerification}
              onPaymentMethodChange={setSelectedPaymentMethod}
              onUpdateVerificationStatus={updateVerificationStatus}
            />
          </div>

          <div
            ref={(node) => {
              accountSectionRef.current['document-upload'] = node
            }}
          >
            <DocumentUploadSection
              uploadInputRef={uploadInputRef}
              uploadedDocuments={uploadedDocuments}
              onDocumentUpload={handleDocumentUpload}
            />
          </div>

          {user.hasPassword && (
            <ProfileSection title='Change Password'>
              <ChangePasswordSection data-testid='account-tab-panel-resolve' onSubmit={async () => Promise.resolve()} />
            </ProfileSection>
          )}

          <ProfileSection title='Communication Preferences'>
            <AccountCommunicationPreferencesSection
              initialValues={communicationPrefs}
              onSave={(values) => {
                onCommunicationPrefsChange(values)
              }}
            />
          </ProfileSection>

          <div
            ref={(node) => {
              accountSectionRef.current['blocked-users'] = node
            }}
          >
            <BlockedUsersSection blockedUsers={blockedUsers} onUnblock={onUnblock} />
          </div>
        </div>
      </div>
    </section>
  )
}
