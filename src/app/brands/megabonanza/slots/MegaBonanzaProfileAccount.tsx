import { useState, type ReactNode } from 'react'
import { ChevronDown, Info } from 'lucide-react'

import { cn } from '@/app/utils/cn'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import { writeClipboardText } from '@/app/utils/clipboard'
import { PlainButton, PlainInput, PlainSelect } from '@/app/components/ui/PlainControls/PlainControls'

/*
 * 1:1 mirror of web-megabonanza `MyProfilePage` (minus the page title).
 * Source: repos/frontend/web-megabonanza/src/pageContainers/MyProfilePage.
 * Section order, titles (i18n pageProfile.*), content and styling match
 * production: each section is a bordered block; titles are collapsible on the
 * mobile viewport (gold --primary), Save/Submit buttons are the red --secondary
 * (#fc1654), inputs are filled base-20 boxes, the Account ID is a white pill.
 */

const ACCOUNT = {
  // getUserAccountIdSelector renders the bare id (no namespace prefix)
  accountId: 'mb-67890',
  firstName: 'Maya',
  lastName: 'Reyes',
  email: 'maya.reyes@example.com',
  phoneNumber: '+1 (619) 555 0199',
  address: '456 Casino Blvd',
  address2: '',
  state: 'NV',
  zip: '89101',
  city: 'Las Vegas',
  country: 'United States',
}

const COPY_TIMEOUT = 3000

/** White Account ID pill: "Account ID:" + id + outlined Copy button. */
function AccountIdBlock() {
  const { isActive: copied, activate: showCopied } = useTemporaryFlag({ durationMs: COPY_TIMEOUT })

  return (
    <div className='mb-account__block mb-account__id-block'>
      <div className='mb-account__id'>
        <div>
          <strong className='mb-account__id-label'>Account ID</strong>
          {ACCOUNT.accountId}
        </div>
        <PlainButton
          className='mb-account__id-copy'
          data-testid='mb-account-copy-id'
          onClick={() => {
            void writeClipboardText(ACCOUNT.accountId)
            showCopied()
          }}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </PlainButton>
      </div>
    </div>
  )
}

interface AccordionProps {
  title: string
  testId: string
  children: ReactNode
}

/** Production ProfileAccordion: bordered block + collapsible gold title with chevron. */
function MBAccountAccordion({ title, testId, children }: AccordionProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className='mb-account__block'>
      <PlainButton
        className='mb-account__acc-title'
        data-testid={testId}
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev)
        }}
      >
        <span className='mb-account__acc-title-text'>{title}</span>
        <ChevronDown
          size={24}
          aria-hidden='true'
          className={cn('mb-account__acc-arrow', open && 'mb-account__acc-arrow--up')}
        />
      </PlainButton>
      {open && <div className='mb-account__acc-body'>{children}</div>}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='mb-account__field'>
      <label className='mb-account__label'>{label}</label>
      {children}
    </div>
  )
}

/** Personal Information form — disabled prefilled identity + editable address. */
function PersonalInformation() {
  return (
    <div className='mb-account__form'>
      <Field label='Name'>
        <div className='mb-account__row'>
          <PlainInput
            className='mb-account__input'
            value={ACCOUNT.firstName}
            placeholder='First Name'
            disabled
            readOnly
          />
          <PlainInput
            className='mb-account__input'
            value={ACCOUNT.lastName}
            placeholder='Last Name'
            disabled
            readOnly
          />
        </div>
      </Field>

      <Field label='Email Address'>
        <PlainInput className='mb-account__input' value={ACCOUNT.email} placeholder='Email Address' disabled readOnly />
      </Field>

      <Field label='Phone Number'>
        <PlainInput
          className='mb-account__input'
          value={ACCOUNT.phoneNumber}
          placeholder='Phone Number'
          disabled
          readOnly
        />
      </Field>

      <Field label='Address'>
        <PlainInput
          className='mb-account__input'
          value={ACCOUNT.address}
          placeholder='Street name and House no.'
          readOnly
        />
        <PlainInput
          className='mb-account__input'
          value={ACCOUNT.address2}
          placeholder='Address line 2(optional)'
          readOnly
        />
        <PlainInput className='mb-account__input' value={ACCOUNT.state} placeholder='State' readOnly />
        <div className='mb-account__row'>
          <PlainInput className='mb-account__input' value={ACCOUNT.zip} placeholder='Zip Code (Postal Code)' readOnly />
          <PlainInput className='mb-account__input' value={ACCOUNT.city} placeholder='City' readOnly />
        </div>
        <PlainSelect className='mb-account__input mb-account__select' defaultValue={ACCOUNT.country} disabled>
          <option>{ACCOUNT.country}</option>
        </PlainSelect>
      </Field>

      <p className='mb-account__note'>
        If your personal information changes, please{' '}
        <a href='https://support.megabonanza.com/hc/en-us/requests/new' target='_blank' rel='noopener noreferrer'>
          contact Customer Support
        </a>
        .
      </p>

      <PlainButton className='mb-account__btn-primary' data-testid='mb-account-personal-save'>
        Save
      </PlainButton>
    </div>
  )
}

/** Google Connect button (Facebook/Apple are commented out in production). */
function SocialConnect() {
  return (
    <PlainButton className='mb-account__google' data-testid='mb-account-connect-google'>
      <svg className='mb-account__google-icon' viewBox='0 0 48 48' aria-hidden='true'>
        <path
          fill='#EA4335'
          d='M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'
        />
        <path
          fill='#4285F4'
          d='M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'
        />
        <path
          fill='#FBBC05'
          d='M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'
        />
        <path
          fill='#34A853'
          d='M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'
        />
      </svg>
      Connect Google
    </PlainButton>
  )
}

/** HardKycVerificationStatus remote module — unverified state. */
function VerificationStatus() {
  return (
    <>
      <p className='mb-account__text'>
        In order to protect your account, please verify it through our secured identity check provider.
      </p>
      <PlainButton className='mb-account__btn-primary' data-testid='mb-account-verify'>
        Verify Account
      </PlainButton>
    </>
  )
}

/** Local PaymentMethodVerification step — unverified default render. */
function PaymentMethodVerification() {
  return (
    <>
      <div className='mb-account__info-row'>
        <Info size={20} aria-hidden='true' className='mb-account__info-icon' />
        <span>Complete the steps to verify your payment method.</span>
      </div>

      <Field label='Payment method'>
        <PlainSelect className='mb-account__input mb-account__select' defaultValue='' disabled>
          <option value=''>Select a Payment Method</option>
        </PlainSelect>
      </Field>

      <ul className='mb-account__rules'>
        <li>Both Front and Back of card must be uploaded.</li>
        <li>Must correspond with credit card number used on site.</li>
        <li>
          Please ensure that your card number is fully visible when submitting your document. Do not hide or mask any
          part of the card number, as this may result in verification failure.
        </li>
      </ul>

      <PlainButton className='mb-account__btn-primary' data-testid='mb-account-submit-payment' disabled>
        Submit Proof of Payment Method
      </PlainButton>

      <p className='mb-account__footnote'>
        We use our trusted partner for verification to meet with global KYC standards.
      </p>
    </>
  )
}

/** Change Password form. */
function ChangePassword() {
  return (
    <div className='mb-account__form'>
      <Field label='Old password'>
        <PlainInput className='mb-account__input' type='password' placeholder='Old password' />
      </Field>
      <Field label='New password'>
        <PlainInput className='mb-account__input' type='password' placeholder='New password' />
      </Field>
      <Field label='Confirm new password'>
        <PlainInput className='mb-account__input' type='password' placeholder='Confirm new password' />
      </Field>
      <PlainButton
        className='mb-account__btn-primary mb-account__btn-primary--mt'
        data-testid='mb-account-save-password'
      >
        Save new password
      </PlainButton>
    </div>
  )
}

/** MultiDocUpload remote module — no pending requests state. */
function DocumentUpload() {
  return (
    <>
      <p className='mb-account__text'>
        Please upload the documents requested by our team. <br />
        You can upload <strong>maximum of 15 documents</strong> under this section.
      </p>
      <p className='mb-account__text'>You currently have no pending document requests.</p>
      <p className='mb-account__upload-history'>Upload History</p>
    </>
  )
}

/** Communication Preferences — Email only (Push/SMS are admin-gated in production). */
function CommunicationPreferences() {
  const [emailOn, setEmailOn] = useState(true)
  const [saved, setSaved] = useState(true)

  return (
    <>
      <ul className='mb-account__prefs'>
        <li className='mb-account__prefs-item'>
          Email
          <PlainButton
            role='switch'
            aria-checked={emailOn}
            aria-label='Email'
            data-testid='mb-account-pref-email'
            className={cn('mb-account__switch', emailOn && 'mb-account__switch--on')}
            onClick={() => {
              setEmailOn((prev) => !prev)
              setSaved(false)
            }}
          >
            <span className='mb-account__switch-thumb' />
          </PlainButton>
        </li>
      </ul>
      <PlainButton
        className='mb-account__btn-primary mb-account__btn-primary--mt'
        data-testid='mb-account-save-prefs'
        disabled={saved}
        onClick={() => {
          setSaved(true)
        }}
      >
        Save
      </PlainButton>
    </>
  )
}

/**
 * MegaBonanza profile "Account" tab — a 1:1 mirror of the production
 * web-megabonanza My Profile page content (without the page title).
 *
 * @returns The full account settings stack.
 *
 * @example
 * ```tsx
 * <MegaBonanzaProfileAccount />
 * ```
 */
export function MegaBonanzaProfileAccount() {
  return (
    <div className='mb-account' data-testid='mb-account'>
      <AccountIdBlock />

      <MBAccountAccordion title='Personal Information' testId='mb-account-acc-personal'>
        <PersonalInformation />
      </MBAccountAccordion>

      <MBAccountAccordion title='Social Connect' testId='mb-account-acc-social'>
        <SocialConnect />
      </MBAccountAccordion>

      <MBAccountAccordion title='Verification Status' testId='mb-account-acc-verification'>
        <VerificationStatus />
      </MBAccountAccordion>

      <MBAccountAccordion title='Payment Method Verification' testId='mb-account-acc-payment'>
        <PaymentMethodVerification />
      </MBAccountAccordion>

      <MBAccountAccordion title='Change Password' testId='mb-account-acc-password'>
        <ChangePassword />
      </MBAccountAccordion>

      <MBAccountAccordion title='Document Upload' testId='mb-account-acc-document'>
        <DocumentUpload />
      </MBAccountAccordion>

      <MBAccountAccordion title='Communication Preferences' testId='mb-account-acc-comms'>
        <CommunicationPreferences />
      </MBAccountAccordion>
    </div>
  )
}

export default MegaBonanzaProfileAccount
