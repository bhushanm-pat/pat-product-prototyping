import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { useBrandStore } from '@/app/brands'
import { ProfileHeaderCard, type ProfileHeaderCardProps } from '@/app/pages/NewProfilePage/components/ProfileHeaderCard'
import { useCreatorStore } from '@/app/stores/features/useCreatorStore'
import { renderWithProviders } from '@/tests/test-utils'

interface ProfileHeaderHarnessProps {
  accountIsVerified?: boolean
  initialNewsletterSubscribed?: boolean
  initialUsername?: string
  jumpToAccountSection?: ProfileHeaderCardProps['jumpToAccountSection']
  onToggleNewsletter?: ProfileHeaderCardProps['onToggleNewsletter']
  onUsernameChange?: ProfileHeaderCardProps['onUsernameChange']
  onViewOtherUserProfile?: ProfileHeaderCardProps['onViewOtherUserProfile']
  onViewPublicProfile?: ProfileHeaderCardProps['onViewPublicProfile']
}

function ProfileHeaderHarness({
  accountIsVerified = false,
  initialNewsletterSubscribed = false,
  initialUsername = 'DemoUser',
  jumpToAccountSection = () => undefined,
  onToggleNewsletter = () => undefined,
  onUsernameChange = () => undefined,
  onViewOtherUserProfile = () => undefined,
  onViewPublicProfile = () => undefined,
}: ProfileHeaderHarnessProps) {
  const [username, setUsername] = useState(initialUsername)
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(initialNewsletterSubscribed)

  return (
    <ProfileHeaderCard
      username={username}
      onUsernameChange={(next) => {
        onUsernameChange(next)
        setUsername(next)
      }}
      accountIsVerified={accountIsVerified}
      newsletterSubscribed={newsletterSubscribed}
      onToggleNewsletter={() => {
        onToggleNewsletter()
        setNewsletterSubscribed((previous) => !previous)
      }}
      onViewPublicProfile={onViewPublicProfile}
      onViewOtherUserProfile={onViewOtherUserProfile}
      jumpToAccountSection={jumpToAccountSection}
    />
  )
}

function createProfileHeaderProps(overrides: Partial<ProfileHeaderCardProps> = {}): ProfileHeaderCardProps {
  return {
    username: 'DemoUser',
    onUsernameChange: vi.fn(),
    accountIsVerified: false,
    newsletterSubscribed: false,
    onToggleNewsletter: vi.fn(),
    onViewPublicProfile: vi.fn(),
    onViewOtherUserProfile: vi.fn(),
    jumpToAccountSection: vi.fn(),
    ...overrides,
  }
}

function renderProfileHeaderCard(props: ProfileHeaderHarnessProps = {}) {
  const jumpToAccountSection = props.jumpToAccountSection ?? vi.fn()
  const onToggleNewsletter = props.onToggleNewsletter ?? vi.fn()
  const onUsernameChange = props.onUsernameChange ?? vi.fn()
  const onViewOtherUserProfile = props.onViewOtherUserProfile ?? vi.fn()
  const onViewPublicProfile = props.onViewPublicProfile ?? vi.fn()

  const view = renderWithProviders(
    <ProfileHeaderHarness
      {...props}
      jumpToAccountSection={jumpToAccountSection}
      onToggleNewsletter={onToggleNewsletter}
      onUsernameChange={onUsernameChange}
      onViewOtherUserProfile={onViewOtherUserProfile}
      onViewPublicProfile={onViewPublicProfile}
    />,
  )

  return {
    ...view,
    jumpToAccountSection,
    onToggleNewsletter,
    onUsernameChange,
    onViewOtherUserProfile,
    onViewPublicProfile,
  }
}

function startUsernameEdit() {
  fireEvent.click(screen.getByRole('button', { name: 'Edit username' }))
  return screen.getByRole('textbox', { name: 'Username' })
}

function openQuickActionsMenu() {
  const trigger = screen.getByRole('button', { name: 'Profile quick actions' })
  fireEvent.click(trigger)
  expect(screen.getByTestId('profile-header-card-menu')).toBeInTheDocument()
  return trigger
}

describe('ProfileHeaderCard', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useBrandStore.getState().setBrand('playfame')
    useCreatorStore.getState().setCreatorMode(false)
  })

  afterEach(() => {
    window.localStorage.clear()
    useBrandStore.getState().setBrand('playfame')
    useCreatorStore.getState().setCreatorMode(false)
  })

  it('saves and cancels username edits through the public component', () => {
    const { onUsernameChange } = renderProfileHeaderCard()

    const input = startUsernameEdit()

    expect(input).toHaveFocus()

    fireEvent.change(input, { target: { value: 'FreshName' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onUsernameChange).toHaveBeenCalledTimes(1)
    expect(onUsernameChange).toHaveBeenLastCalledWith('FreshName')
    expect(screen.getByTestId('profile-username-display')).toHaveTextContent('FreshName')

    fireEvent.change(startUsernameEdit(), { target: { value: 'DiscardedName' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onUsernameChange).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('profile-username-display')).toHaveTextContent('FreshName')
  })

  it('keeps invalid usernames in edit mode with a validation error', () => {
    const { onUsernameChange } = renderProfileHeaderCard()

    fireEvent.change(startUsernameEdit(), { target: { value: 'LuckySpins' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onUsernameChange).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('LuckySpins')
    expect(screen.getByTestId('profile-username-error')).toHaveTextContent(
      'This nickname is already taken in your brand group.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByTestId('profile-username-error')).not.toBeInTheDocument()
    expect(screen.getByTestId('profile-username-display')).toHaveTextContent('DemoUser')
  })

  it('commits username edits with Enter and cancels them with Escape', () => {
    const { onUsernameChange } = renderProfileHeaderCard()

    const enterInput = startUsernameEdit()
    fireEvent.change(enterInput, { target: { value: 'KeyboardName' } })
    fireEvent.keyDown(enterInput, { key: 'Enter' })

    expect(onUsernameChange).toHaveBeenCalledTimes(1)
    expect(onUsernameChange).toHaveBeenLastCalledWith('KeyboardName')
    expect(screen.getByTestId('profile-username-display')).toHaveTextContent('KeyboardName')

    const escapeInput = startUsernameEdit()
    fireEvent.change(escapeInput, { target: { value: 'ShouldDisappear' } })
    fireEvent.keyDown(escapeInput, { key: 'Escape' })

    expect(onUsernameChange).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('profile-username-display')).toHaveTextContent('KeyboardName')
    expect(screen.queryByRole('textbox', { name: 'Username' })).not.toBeInTheDocument()
  })

  it('opens and closes the overflow menu from the trigger and outside clicks', () => {
    renderProfileHeaderCard()

    const trigger = openQuickActionsMenu()

    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    fireEvent.mouseDown(document.body)

    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('runs overflow menu jump and profile callbacks while closing the menu', () => {
    const { jumpToAccountSection, onToggleNewsletter, onViewOtherUserProfile, onViewPublicProfile } =
      renderProfileHeaderCard()

    openQuickActionsMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Change E-Mail' }))
    expect(jumpToAccountSection).toHaveBeenLastCalledWith('personal-information')
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Blocked Members' }))
    expect(jumpToAccountSection).toHaveBeenLastCalledWith('blocked-users')
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Update Payment Details' }))
    expect(jumpToAccountSection).toHaveBeenLastCalledWith('payment-method-verification')
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'View Public Profile' }))
    expect(onViewPublicProfile).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'View Other User (Demo)' }))
    expect(onViewOtherUserProfile).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    expect(screen.getByRole('menuitem', { name: 'Subscribe Newsletter' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Subscribe Newsletter' }))
    expect(onToggleNewsletter).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('profile-header-card-menu')).not.toBeInTheDocument()

    openQuickActionsMenu()
    expect(screen.getByRole('menuitem', { name: 'Unsubscribe Newsletter' })).toBeInTheDocument()
  })

  it('uses the unsubscribe newsletter menu label when already subscribed', () => {
    renderProfileHeaderCard({ initialNewsletterSubscribed: true })

    openQuickActionsMenu()

    expect(screen.getByRole('menuitem', { name: 'Unsubscribe Newsletter' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Subscribe Newsletter' })).not.toBeInTheDocument()
  })

  it('renders the verified chip only for verified accounts', () => {
    const { rerender } = renderWithProviders(<ProfileHeaderCard {...createProfileHeaderProps()} />)

    expect(screen.queryByTestId('profile-chip-verified')).not.toBeInTheDocument()
    expect(screen.getByTestId('profile-chip-unverified')).toHaveTextContent('Unverified')
    expect(screen.getByTestId('profile-chip-new-member')).toHaveTextContent('New Member')

    rerender(<ProfileHeaderCard {...createProfileHeaderProps({ accountIsVerified: true })} />)

    expect(screen.getByTestId('profile-chip-verified')).toHaveTextContent('Verified')
  })
})
