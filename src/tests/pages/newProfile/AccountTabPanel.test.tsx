import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState, type RefObject } from 'react'
import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { useBrandStore } from '@/app/brands'
import { AccountTabPanel } from '@/app/pages/NewProfilePage/components/AccountTabPanel'
import {
  MAX_DOCUMENT_UPLOADS,
  PAYMENT_METHOD_OPTIONS,
  type BlockedUser,
} from '@/app/pages/NewProfilePage/components/profileTypes'
import { ACCOUNT_TARGET_SECTIONS, type AccountTargetSection } from '@/app/pages/NewProfilePage/lib/profileSections'
import type { ComplianceProgress } from '@/app/pages/NewProfilePage/lib/profileLogic'
import { renderWithProviders } from '@/tests/test-utils'

const DEFAULT_COMPLIANCE_PROGRESS: ComplianceProgress = {
  idVerification: 'required',
  addressVerification: 'required',
  paymentMethodVerification: 'required',
  documentUpload: 'required',
}

const DEFAULT_COMMUNICATION_PREFS: CommunicationPreferences = {
  email: true,
  push: true,
  sms: false,
}

interface AccountTabPanelHarnessProps {
  accountSectionRef: RefObject<Record<AccountTargetSection, HTMLDivElement | null>>
  blockedUsers: BlockedUser[]
  initialComplianceProgress?: ComplianceProgress
  onComplianceProgressChange: (next: ComplianceProgress) => void
  onUnblock: (userId: string) => void
}

function createAccountSectionRefMap(): Record<AccountTargetSection, HTMLDivElement | null> {
  return Object.fromEntries(ACCOUNT_TARGET_SECTIONS.map((section) => [section, null])) as Record<
    AccountTargetSection,
    HTMLDivElement | null
  >
}

function AccountTabPanelHarness({
  accountSectionRef,
  blockedUsers,
  initialComplianceProgress = DEFAULT_COMPLIANCE_PROGRESS,
  onComplianceProgressChange,
  onUnblock,
}: AccountTabPanelHarnessProps) {
  const [complianceProgress, setComplianceProgress] = useState(initialComplianceProgress)
  const [communicationPrefs, setCommunicationPrefs] = useState(DEFAULT_COMMUNICATION_PREFS)

  return (
    <AccountTabPanel
      complianceProgress={complianceProgress}
      onComplianceProgressChange={(next) => {
        onComplianceProgressChange(next)
        setComplianceProgress(next)
      }}
      communicationPrefs={communicationPrefs}
      onCommunicationPrefsChange={setCommunicationPrefs}
      blockedUsers={blockedUsers}
      onUnblock={onUnblock}
      accountSectionRef={accountSectionRef}
    />
  )
}

function renderAccountTabPanel({
  blockedUsers = [],
  initialComplianceProgress = DEFAULT_COMPLIANCE_PROGRESS,
  onComplianceProgressChange = vi.fn(),
  onUnblock = vi.fn(),
}: {
  blockedUsers?: BlockedUser[]
  initialComplianceProgress?: ComplianceProgress
  onComplianceProgressChange?: (next: ComplianceProgress) => void
  onUnblock?: (userId: string) => void
} = {}) {
  const accountSectionRef: RefObject<Record<AccountTargetSection, HTMLDivElement | null>> = {
    current: createAccountSectionRefMap(),
  }

  const view = renderWithProviders(
    <AccountTabPanelHarness
      accountSectionRef={accountSectionRef}
      blockedUsers={blockedUsers}
      initialComplianceProgress={initialComplianceProgress}
      onComplianceProgressChange={onComplianceProgressChange}
      onUnblock={onUnblock}
    />,
  )

  return { ...view, accountSectionRef, onComplianceProgressChange, onUnblock }
}

describe('AccountTabPanel', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useBrandStore.getState().setBrand('megabonanza')
  })

  afterEach(() => {
    window.localStorage.clear()
    useBrandStore.getState().setBrand('playfame')
  })

  it('renders brand-specific account and personal information with registered account section refs', () => {
    const { accountSectionRef } = renderAccountTabPanel()

    expect(screen.getByText('Account ID')).toBeInTheDocument()
    expect(screen.getByText('mb-67890')).toBeInTheDocument()
    expect(screen.getByText('Maya')).toBeInTheDocument()
    expect(screen.getByText('Reyes')).toBeInTheDocument()
    expect(screen.getByText('maya.reyes@example.com')).toBeInTheDocument()
    expect(screen.queryByText('demo-user-12345')).not.toBeInTheDocument()
    expect(screen.queryByText('demo@playfame.com')).not.toBeInTheDocument()

    expect(accountSectionRef.current['personal-information']).toHaveTextContent('Personal Information')
    expect(accountSectionRef.current['verification-status']).toHaveTextContent('Verification Status')
    expect(accountSectionRef.current['payment-method-verification']).toHaveTextContent('Payment Method Verification')
    expect(accountSectionRef.current['document-upload']).toHaveTextContent('Document Upload')
    expect(accountSectionRef.current['blocked-users']).toHaveTextContent('Blocked Users')
  })

  it('progresses identity and address verification through public callbacks', () => {
    const { onComplianceProgressChange } = renderAccountTabPanel()
    const identityButton = screen.getByTestId('account-tab-panel-update-verification-status-2')

    fireEvent.click(identityButton)

    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      idVerification: 'in_progress',
    })
    expect(identityButton).toHaveTextContent('Complete')

    fireEvent.click(identityButton)

    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      idVerification: 'verified',
    })
    expect(identityButton).toHaveTextContent('Verified')
    expect(identityButton).toBeDisabled()

    const addressInlineButton = screen.getByTestId('account-tab-panel-update-verification-status')

    fireEvent.click(addressInlineButton)

    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      idVerification: 'verified',
      addressVerification: 'in_progress',
    })
    expect(addressInlineButton).toHaveTextContent('Complete')

    fireEvent.click(addressInlineButton)

    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      idVerification: 'verified',
      addressVerification: 'verified',
    })
    expect(screen.queryByTestId('account-tab-panel-update-verification-status')).not.toBeInTheDocument()
  })

  it('toggles social connect button labels', () => {
    renderAccountTabPanel()

    fireEvent.click(screen.getByRole('button', { name: 'Connect Google' }))
    fireEvent.click(screen.getByRole('button', { name: 'Connect Apple' }))

    expect(screen.getByRole('button', { name: 'Connected Google' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Connected Apple' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Connected Google' }))

    expect(screen.getByRole('button', { name: 'Connect Google' })).toBeInTheDocument()
  })

  it('enables payment proof submission only after payment method selection', () => {
    const { onComplianceProgressChange } = renderAccountTabPanel()
    const proofButton = screen.getByRole('button', { name: 'Submit Proof of Payment Method' })

    expect(proofButton).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Payment Method'), { target: { value: PAYMENT_METHOD_OPTIONS[0] } })

    expect(proofButton).not.toBeDisabled()

    fireEvent.click(proofButton)

    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      paymentMethodVerification: 'in_progress',
    })
  })

  it('deduplicates and caps document uploads while reporting upload progress', () => {
    const { onComplianceProgressChange } = renderAccountTabPanel()
    const fileInput = screen.getByTestId('account-upload-document-input')

    expect(screen.getByTestId('account-documents-empty')).toHaveTextContent('No documents uploaded yet.')

    fireEvent.change(fileInput, {
      target: {
        files: [
          new File(['front'], 'identity-front.pdf', { type: 'application/pdf' }),
          new File(['back'], 'identity-back.pdf', { type: 'application/pdf' }),
          new File(['front-duplicate'], 'identity-front.pdf', { type: 'application/pdf' }),
        ],
      },
    })

    const uploadedList = screen.getByTestId('account-documents-list')

    expect(screen.getByText(`2/${String(MAX_DOCUMENT_UPLOADS)} uploaded`)).toBeInTheDocument()
    expect(within(uploadedList).getAllByText('identity-front.pdf')).toHaveLength(1)
    expect(within(uploadedList).getByText('identity-back.pdf')).toBeInTheDocument()
    expect(onComplianceProgressChange).toHaveBeenLastCalledWith({
      ...DEFAULT_COMPLIANCE_PROGRESS,
      documentUpload: 'uploaded',
    })

    fireEvent.change(fileInput, {
      target: {
        files: Array.from(
          { length: MAX_DOCUMENT_UPLOADS + 2 },
          (_, index) => new File(['document'], `document-${String(index)}.pdf`, { type: 'application/pdf' }),
        ),
      },
    })

    expect(
      screen.getByText(`${String(MAX_DOCUMENT_UPLOADS)}/${String(MAX_DOCUMENT_UPLOADS)} uploaded`),
    ).toBeInTheDocument()
    expect(within(screen.getByTestId('account-documents-list')).getAllByRole('listitem')).toHaveLength(
      MAX_DOCUMENT_UPLOADS,
    )
  })

  it('calls unblock action for blocked users', () => {
    const { onUnblock } = renderAccountTabPanel({
      blockedUsers: [
        { id: 'blocked-1', username: 'SpamKing_2025' },
        { id: 'blocked-2', username: 'ChatFlooder' },
      ],
    })

    fireEvent.click(screen.getByRole('button', { name: 'Unblock SpamKing_2025' }))

    expect(onUnblock).toHaveBeenCalledTimes(1)
    expect(onUnblock).toHaveBeenCalledWith('blocked-1')
  })
})
