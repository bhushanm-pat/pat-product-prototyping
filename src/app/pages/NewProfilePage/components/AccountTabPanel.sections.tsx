import type { ChangeEvent, RefObject } from 'react'
import { Apple, Check, Globe, Upload, X } from 'lucide-react'
import { m as MotionEl } from 'motion/react'
import type { PersonalInfo } from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'
import { PersonalInfoSection } from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import { Button } from '@/app/components/ui'
import type { ComplianceProgress, VerificationStatus } from '@/app/pages/NewProfilePage/lib/profileLogic'
import {
  MAX_DOCUMENT_UPLOADS,
  PAYMENT_METHOD_OPTIONS,
  type BlockedUser,
} from '@/app/pages/NewProfilePage/components/profileTypes'
import { getVerificationTagClass } from '@/app/pages/NewProfilePage/components/profileHelpers'

type VerificationStatusKey = 'idVerification' | 'addressVerification' | 'paymentMethodVerification'

interface PersonalInformationAccountSectionProps {
  addressVerification: VerificationStatus
  onUpdateVerificationStatus: (key: 'addressVerification', value: VerificationStatus) => void
  personalInfo: PersonalInfo
}

interface VerificationStatusSectionProps {
  complianceProgress: ComplianceProgress
  onUpdateVerificationStatus: (key: VerificationStatusKey, value: VerificationStatus) => void
}

interface SocialConnectSectionProps {
  onToggleApple: () => void
  onToggleGoogle: () => void
  socialConnections: {
    apple: boolean
    google: boolean
  }
}

interface PaymentMethodVerificationSectionProps {
  onPaymentMethodChange: (nextPaymentMethod: string) => void
  onUpdateVerificationStatus: (key: 'paymentMethodVerification', value: VerificationStatus) => void
  paymentMethodVerification: VerificationStatus
  selectedPaymentMethod: string
}

interface DocumentUploadSectionProps {
  onDocumentUpload: (event: ChangeEvent<HTMLInputElement>) => void
  uploadInputRef: RefObject<HTMLInputElement | null>
  uploadedDocuments: string[]
}

interface BlockedUsersSectionProps {
  blockedUsers: BlockedUser[]
  onUnblock: (userId: string) => void
}

function getVerificationStatusLabel(status: VerificationStatus): string {
  if (status === 'verified') return 'Verified'
  if (status === 'in_progress') return 'In Progress'
  return 'Action Required'
}

function getNextVerificationStatus(status: VerificationStatus): VerificationStatus {
  return status === 'required' ? 'in_progress' : 'verified'
}

function getVerificationStatusSummary(complianceProgress: ComplianceProgress): string {
  if (complianceProgress.idVerification === 'verified' && complianceProgress.addressVerification === 'verified') {
    return 'Verified'
  }
  if (complianceProgress.idVerification === 'in_progress' || complianceProgress.addressVerification === 'in_progress') {
    return 'In Progress'
  }
  return 'Action Required'
}

function getVerificationStatusTag(verificationStatusSummary: string): VerificationStatus {
  if (verificationStatusSummary === 'Verified') return 'verified'
  if (verificationStatusSummary === 'In Progress') return 'in_progress'
  return 'required'
}

/** Renders personal information with the address verification inline action. */
export function PersonalInformationAccountSection({
  addressVerification,
  onUpdateVerificationStatus,
  personalInfo,
}: PersonalInformationAccountSectionProps) {
  return (
    <ProfileSection title='Personal Information' defaultOpen>
      <PersonalInfoSection
        info={personalInfo}
        isFullMode={true}
        onContactSupport={() => {
          // Mock: route to support flow in production
        }}
      />
      {addressVerification !== 'verified' && (
        <div className='new-profile-account-inline-action'>
          <span className={getVerificationTagClass(addressVerification)}>
            {addressVerification === 'required' ? 'Address Required' : 'Address In Progress'}
          </span>
          <Button
            data-testid='account-tab-panel-update-verification-status'
            variant='outline-muted'
            size='xs'
            onClick={() => {
              onUpdateVerificationStatus('addressVerification', getNextVerificationStatus(addressVerification))
            }}
          >
            {addressVerification === 'required' ? 'Start' : 'Complete'}
          </Button>
        </div>
      )}
    </ProfileSection>
  )
}

/** Renders the account verification status section. */
export function VerificationStatusSection({
  complianceProgress,
  onUpdateVerificationStatus,
}: VerificationStatusSectionProps) {
  const verificationStatusSummary = getVerificationStatusSummary(complianceProgress)
  const verificationStatusTag = getVerificationStatusTag(verificationStatusSummary)

  return (
    <ProfileSection
      title='Verification Status'
      defaultOpen
      rightIcon={
        <span className={`new-profile-account-status-label ${getVerificationTagClass(verificationStatusTag)}`}>
          {verificationStatusSummary}
        </span>
      }
    >
      <p className='new-profile-account-status-message'>
        Complete your personal information in order to begin the verification process.
      </p>
      <div className='new-profile-account-status-list'>
        <article className='new-profile-account-status-item'>
          <div>
            <h3 className='new-profile-account-status-title'>Identity Verification</h3>
            <span className={getVerificationTagClass(complianceProgress.idVerification)}>
              {getVerificationStatusLabel(complianceProgress.idVerification)}
            </span>
          </div>
          <Button
            data-testid='account-tab-panel-update-verification-status-2'
            variant='outline-muted'
            size='xs'
            disabled={complianceProgress.idVerification === 'verified'}
            onClick={() => {
              onUpdateVerificationStatus('idVerification', getNextVerificationStatus(complianceProgress.idVerification))
            }}
          >
            {complianceProgress.idVerification === 'verified'
              ? 'Verified'
              : complianceProgress.idVerification === 'required'
                ? 'Start'
                : 'Complete'}
          </Button>
        </article>

        <article className='new-profile-account-status-item'>
          <div>
            <h3 className='new-profile-account-status-title'>Proof of Address</h3>
            <span className={getVerificationTagClass(complianceProgress.addressVerification)}>
              {getVerificationStatusLabel(complianceProgress.addressVerification)}
            </span>
          </div>
          <Button
            data-testid='account-tab-panel-update-verification-status-3'
            variant='outline-muted'
            size='xs'
            disabled={complianceProgress.addressVerification === 'verified'}
            onClick={() => {
              onUpdateVerificationStatus(
                'addressVerification',
                getNextVerificationStatus(complianceProgress.addressVerification),
              )
            }}
          >
            {complianceProgress.addressVerification === 'verified'
              ? 'Verified'
              : complianceProgress.addressVerification === 'required'
                ? 'Start'
                : 'Complete'}
          </Button>
        </article>
      </div>
    </ProfileSection>
  )
}

/** Renders social account connect controls. */
export function SocialConnectSection({ onToggleApple, onToggleGoogle, socialConnections }: SocialConnectSectionProps) {
  return (
    <ProfileSection title='Social Connect'>
      <div className='new-profile-social-connect-list'>
        <Button
          data-testid='account-tab-panel-social-connections'
          variant='outline-muted'
          size='sm'
          fullWidth
          leftIcon={<Globe />}
          onClick={onToggleGoogle}
        >
          {socialConnections.google ? 'Connected Google' : 'Connect Google'}
        </Button>
        <Button
          data-testid='account-tab-panel-social-connections-2'
          variant='outline-muted'
          size='sm'
          fullWidth
          leftIcon={<Apple />}
          onClick={onToggleApple}
        >
          {socialConnections.apple ? 'Connected Apple' : 'Connect Apple'}
        </Button>
      </div>
    </ProfileSection>
  )
}

/** Renders payment method selection and proof submission. */
export function PaymentMethodVerificationSection({
  onPaymentMethodChange,
  onUpdateVerificationStatus,
  paymentMethodVerification,
  selectedPaymentMethod,
}: PaymentMethodVerificationSectionProps) {
  return (
    <ProfileSection title='Payment Method Verification' defaultOpen>
      <div className='new-profile-payment-verification'>
        <label htmlFor='paymentMethod' className='new-profile-payment-label'>
          Payment Method
        </label>
        <MotionEl.select
          data-testid='account-payment-method-select'
          id='paymentMethod'
          name='paymentMethod'
          value={selectedPaymentMethod}
          className='new-profile-payment-select'
          onChange={(event) => {
            onPaymentMethodChange(event.currentTarget.value)
          }}
        >
          <option value=''>Select a payment method</option>
          {PAYMENT_METHOD_OPTIONS.map((methodOption) => (
            <option key={methodOption} value={methodOption}>
              {methodOption}
            </option>
          ))}
        </MotionEl.select>

        <ul className='new-profile-payment-rules'>
          <li>Both Front and Back of card must be uploaded.</li>
          <li>Must correspond with credit card number used on site.</li>
          <li>Please ensure card number is fully visible when submitting proof.</li>
        </ul>

        <Button
          data-testid='account-tab-panel-update-verification-status-4'
          variant='outline-muted'
          size='sm'
          fullWidth
          disabled={selectedPaymentMethod.length === 0}
          onClick={() => {
            onUpdateVerificationStatus(
              'paymentMethodVerification',
              getNextVerificationStatus(paymentMethodVerification),
            )
          }}
        >
          Submit Proof of Payment Method
        </Button>

        <p className='new-profile-payment-footnote'>
          We use our trusted partner for verification to meet with global KYC standards.
        </p>
      </div>
    </ProfileSection>
  )
}

/** Renders document upload controls and uploaded document names. */
export function DocumentUploadSection({
  onDocumentUpload,
  uploadInputRef,
  uploadedDocuments,
}: DocumentUploadSectionProps) {
  return (
    <ProfileSection title='Document Upload' defaultOpen>
      <div className='new-profile-document-upload'>
        <p className='new-profile-document-upload__text'>
          Please upload only the documents listed here or requested by our team. You can upload up to{' '}
          <strong>{String(MAX_DOCUMENT_UPLOADS)} documents</strong>.
        </p>
        <p className='new-profile-document-upload__text'>
          For card images, please use the Payment Method Verification section.
        </p>
        <Button
          data-testid='account-upload-document'
          variant='outline-muted'
          size='sm'
          leftIcon={<Upload />}
          onClick={() => {
            uploadInputRef.current?.click()
          }}
        >
          Upload Document
        </Button>
        <MotionEl.input
          ref={uploadInputRef}
          data-testid='account-upload-document-input'
          type='file'
          onChange={onDocumentUpload}
          className='new-profile-document-upload__input'
          multiple
        />
        {uploadedDocuments.length === 0 ? (
          <p data-testid='account-documents-empty' className='new-profile-document-upload__empty'>
            No documents uploaded yet.
          </p>
        ) : (
          <>
            <p className='new-profile-document-upload__count'>
              {String(uploadedDocuments.length)}/{String(MAX_DOCUMENT_UPLOADS)} uploaded
            </p>
            <ul data-testid='account-documents-list' className='new-profile-document-upload__list'>
              {uploadedDocuments.map((documentName) => (
                <li key={documentName} className='new-profile-document-upload__item'>
                  <Check size={12} aria-hidden='true' />
                  <span>{documentName}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </ProfileSection>
  )
}

/** Renders the blocked users account section. */
export function BlockedUsersSection({ blockedUsers, onUnblock }: BlockedUsersSectionProps) {
  return (
    <ProfileSection title='Blocked Users' defaultOpen>
      <div data-testid='account-blocked-users' className='new-profile-blocked-users'>
        {blockedUsers.length === 0 ? (
          <p data-testid='account-blocked-users-empty' className='new-profile-blocked-users__empty'>
            No blocked users.
          </p>
        ) : (
          <ul data-testid='account-blocked-users-list' className='new-profile-blocked-users__list'>
            {blockedUsers.map((user) => (
              <li key={user.id} className='new-profile-blocked-users__item'>
                <span className='new-profile-blocked-users__username'>{user.username}</span>
                <MotionEl.button
                  data-testid='account-tab-panel-unblock'
                  className='new-profile-blocked-users__remove'
                  type='button'
                  aria-label={`Unblock ${user.username}`}
                  onClick={() => {
                    onUnblock(user.id)
                  }}
                >
                  <X size={16} aria-hidden='true' />
                </MotionEl.button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ProfileSection>
  )
}
