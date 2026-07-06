import { Button, Input } from '@/app/components/ui'
import { CheckCircle2, Crown, MoreHorizontal, Pencil, UserRound } from 'lucide-react'
import { m as MotionEl } from 'motion/react'
import type { KeyboardEventHandler, RefObject } from 'react'

interface ProfileHeaderQuickActionsMenuProps {
  isOpen: boolean
  menuRef: RefObject<HTMLDivElement | null>
  newsletterSubscribed: boolean
  onBlockedMembers: () => void
  onChangeEmail: () => void
  onToggleMenu: () => void
  onToggleNewsletter: () => void
  onUpdatePaymentDetails: () => void
  onViewOtherUserProfile: () => void
  onViewPublicProfile: () => void
}

interface ProfileUsernameBlockProps {
  inputRef: RefObject<HTMLInputElement | null>
  isEditingUsername: boolean
  memberSinceText: string
  onStartUsernameEdit: () => void
  onUsernameCancel: () => void
  onUsernameConfirm: () => void
  onUsernameDraftChange: (next: string) => void
  onUsernameKeyDown: KeyboardEventHandler<HTMLInputElement>
  username: string
  usernameDraft: string
  usernameError: string | null
}

interface ProfileChipRowProps {
  accountIsVerified: boolean
}

/** Renders the profile header overflow quick-actions menu. */
export function ProfileHeaderQuickActionsMenu({
  isOpen,
  menuRef,
  newsletterSubscribed,
  onBlockedMembers,
  onChangeEmail,
  onToggleMenu,
  onToggleNewsletter,
  onUpdatePaymentDetails,
  onViewOtherUserProfile,
  onViewPublicProfile,
}: ProfileHeaderQuickActionsMenuProps) {
  return (
    <div className='new-profile-header-topbar' ref={menuRef}>
      <MotionEl.button
        data-testid='profile-header-card-is-overflow-menu-open'
        type='button'
        className='new-profile-overflow-button'
        aria-label='Profile quick actions'
        aria-haspopup='menu'
        aria-expanded={isOpen}
        onClick={onToggleMenu}
      >
        <MoreHorizontal size={18} aria-hidden='true' />
      </MotionEl.button>

      {isOpen && (
        <div
          data-testid='profile-header-card-menu'
          className='new-profile-overflow-menu'
          role='menu'
          aria-label='Profile quick actions'
        >
          <MotionEl.button
            data-testid='profile-menu-change-email'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onChangeEmail}
          >
            Change E-Mail
          </MotionEl.button>
          <MotionEl.button
            data-testid='profile-menu-blocked-members'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onBlockedMembers}
          >
            Blocked Members
          </MotionEl.button>
          <MotionEl.button
            data-testid='profile-menu-update-payment'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onUpdatePaymentDetails}
          >
            Update Payment Details
          </MotionEl.button>
          <MotionEl.button
            data-testid='profile-menu-view-public'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onViewPublicProfile}
          >
            View Public Profile
          </MotionEl.button>
          <MotionEl.button
            data-testid='profile-menu-view-other-user'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onViewOtherUserProfile}
          >
            View Other User (Demo)
          </MotionEl.button>
          <MotionEl.button
            data-testid='profile-menu-toggle-newsletter'
            type='button'
            className='new-profile-overflow-item'
            role='menuitem'
            onClick={onToggleNewsletter}
          >
            {newsletterSubscribed ? 'Unsubscribe Newsletter' : 'Subscribe Newsletter'}
          </MotionEl.button>
        </div>
      )}
    </div>
  )
}

/** Renders the profile username display and edit controls. */
export function ProfileUsernameBlock({
  inputRef,
  isEditingUsername,
  memberSinceText,
  onStartUsernameEdit,
  onUsernameCancel,
  onUsernameConfirm,
  onUsernameDraftChange,
  onUsernameKeyDown,
  username,
  usernameDraft,
  usernameError,
}: ProfileUsernameBlockProps) {
  return (
    <div className='new-profile-identity-block'>
      {!isEditingUsername ? (
        <div className='new-profile-username-row'>
          <h2 data-testid='profile-username-display' className='new-profile-username'>
            {username}
          </h2>
          <MotionEl.button
            data-testid='profile-header-card-edit-username'
            type='button'
            className='new-profile-username-edit-trigger'
            aria-label='Edit username'
            onClick={onStartUsernameEdit}
          >
            <Pencil size={14} aria-hidden='true' />
          </MotionEl.button>
        </div>
      ) : (
        <div className='new-profile-username-edit-block'>
          <Input
            ref={inputRef}
            value={usernameDraft}
            onChange={(event) => {
              onUsernameDraftChange(event.currentTarget.value)
            }}
            onKeyDown={onUsernameKeyDown}
            placeholder='Enter username'
            className='new-profile-username-input'
            aria-label='Username'
            autoComplete='off'
            maxLength={20}
          />
          {usernameError && (
            <p data-testid='profile-username-error' className='new-profile-username-error'>
              {usernameError}
            </p>
          )}
          <div className='new-profile-inline-actions'>
            <Button
              data-testid='profile-header-card-username-cancel'
              variant='outline-muted'
              size='xs'
              onClick={onUsernameCancel}
            >
              Cancel
            </Button>
            <Button
              data-testid='profile-header-card-username-confirm'
              variant='action'
              size='xs'
              onClick={onUsernameConfirm}
            >
              Save
            </Button>
          </div>
        </div>
      )}
      <p className='new-profile-member-since'>{memberSinceText}</p>
    </div>
  )
}

/** Renders the profile status chip row. */
export function ProfileChipRow({ accountIsVerified }: ProfileChipRowProps) {
  return (
    <div data-testid='profile-chip-row' className='new-profile-chip-row'>
      {accountIsVerified && (
        <span data-testid='profile-chip-verified' className='new-profile-chip'>
          <CheckCircle2 size={12} aria-hidden='true' />
          Verified
        </span>
      )}
      <span data-testid='profile-chip-unverified' className='new-profile-chip'>
        <Crown size={12} aria-hidden='true' />
        Unverified
      </span>
      <span data-testid='profile-chip-new-member' className='new-profile-chip'>
        <UserRound size={12} aria-hidden='true' />
        New Member
      </span>
    </div>
  )
}
