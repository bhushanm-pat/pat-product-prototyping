import { useBrandId, useIsFeatureAvailable } from '@/app/brands'
import { AvatarEdit } from '@/app/components/ui'
import {
  ProfileChipRow,
  ProfileHeaderQuickActionsMenu,
  ProfileUsernameBlock,
} from '@/app/pages/NewProfilePage/components/ProfileHeaderCard.parts'
import { formatMemberDuration } from '@/app/pages/NewProfilePage/components/profileHelpers'
import { MOCK_USER } from '@/app/pages/NewProfilePage/components/profileTypes'
import { validateUsername, type AccountTargetSection } from '@/app/pages/NewProfilePage/lib/profileLogic'
import { useCreatorMode } from '@/app/stores/features/useCreatorStore'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

export interface ProfileHeaderCardProps {
  username: string
  onUsernameChange: (next: string) => void
  accountIsVerified: boolean
  newsletterSubscribed: boolean
  onToggleNewsletter: () => void
  onViewPublicProfile: () => void
  onViewOtherUserProfile: () => void
  jumpToAccountSection: (target: AccountTargetSection) => void
}

/** Profile header card with avatar, username editor, chips, and overflow menu. */
export function ProfileHeaderCard({
  username,
  onUsernameChange,
  accountIsVerified,
  newsletterSubscribed,
  onToggleNewsletter,
  onViewPublicProfile,
  onViewOtherUserProfile,
  jumpToAccountSection,
}: ProfileHeaderCardProps) {
  const brandId = useBrandId()
  const isCreatorMode = useCreatorMode()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')

  const [isEditingUsername, setIsEditingUsername] = useState(false)
  const [usernameDraft, setUsernameDraft] = useState(username)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [isOverflowMenuOpen, setIsOverflowMenuOpen] = useState(false)

  const usernameInputRef = useRef<HTMLInputElement | null>(null)
  const overflowMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isOverflowMenuOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (!overflowMenuRef.current) return
      if (!overflowMenuRef.current.contains(event.target as Node)) {
        setIsOverflowMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [isOverflowMenuOpen])

  useEffect(() => {
    if (!isEditingUsername) return
    usernameInputRef.current?.focus()
    usernameInputRef.current?.select()
  }, [isEditingUsername])

  const handleUsernameCancel = () => {
    setUsernameDraft(username)
    setUsernameError(null)
    setIsEditingUsername(false)
  }

  const handleUsernameConfirm = () => {
    const validationError = validateUsername({
      candidate: usernameDraft,
      currentUsername: username,
      currentBrand: brandId,
    })

    if (validationError) {
      setUsernameError(validationError)
      return
    }

    const normalizedUsername = usernameDraft.trim()
    onUsernameChange(normalizedUsername)
    setUsernameDraft(normalizedUsername)
    setUsernameError(null)
    setIsEditingUsername(false)
  }

  const handleUsernameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleUsernameConfirm()
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      handleUsernameCancel()
    }
  }

  const handleUsernameEditStart = () => {
    setUsernameDraft(username)
    setUsernameError(null)
    setIsEditingUsername(true)
  }

  const handleUsernameDraftChange = (next: string) => {
    setUsernameDraft(next)
    if (usernameError) {
      setUsernameError(null)
    }
  }

  const handleOverflowMenuToggle = () => {
    setIsOverflowMenuOpen((previous) => !previous)
  }

  const handleChangeEmail = () => {
    setIsOverflowMenuOpen(false)
    jumpToAccountSection('personal-information')
  }

  const handleBlockedMembers = () => {
    setIsOverflowMenuOpen(false)
    jumpToAccountSection('blocked-users')
  }

  const handleUpdatePaymentDetails = () => {
    setIsOverflowMenuOpen(false)
    jumpToAccountSection('payment-method-verification')
  }

  const handleViewPublicProfile = () => {
    onViewPublicProfile()
    setIsOverflowMenuOpen(false)
  }

  const handleViewOtherUserProfile = () => {
    onViewOtherUserProfile()
    setIsOverflowMenuOpen(false)
  }

  const handleToggleNewsletter = () => {
    onToggleNewsletter()
    setIsOverflowMenuOpen(false)
  }

  const memberSinceText = formatMemberDuration(MOCK_USER.accountCreatedAt)

  return (
    <section data-testid='profile-header-card' className='new-profile-header-card'>
      <ProfileHeaderQuickActionsMenu
        isOpen={isOverflowMenuOpen}
        menuRef={overflowMenuRef}
        newsletterSubscribed={newsletterSubscribed}
        onBlockedMembers={handleBlockedMembers}
        onChangeEmail={handleChangeEmail}
        onToggleMenu={handleOverflowMenuToggle}
        onToggleNewsletter={handleToggleNewsletter}
        onUpdatePaymentDetails={handleUpdatePaymentDetails}
        onViewOtherUserProfile={handleViewOtherUserProfile}
        onViewPublicProfile={handleViewPublicProfile}
      />

      <AvatarEdit displayName={username} canUpload={hasCreators && isCreatorMode} size={116} align='center' />

      <div className='new-profile-header-info'>
        <ProfileUsernameBlock
          inputRef={usernameInputRef}
          isEditingUsername={isEditingUsername}
          memberSinceText={memberSinceText}
          onStartUsernameEdit={handleUsernameEditStart}
          onUsernameCancel={handleUsernameCancel}
          onUsernameConfirm={handleUsernameConfirm}
          onUsernameDraftChange={handleUsernameDraftChange}
          onUsernameKeyDown={handleUsernameKeyDown}
          username={username}
          usernameDraft={usernameDraft}
          usernameError={usernameError}
        />

        <ProfileChipRow accountIsVerified={accountIsVerified} />
      </div>
    </section>
  )
}
