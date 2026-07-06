import { AvatarView, Button, Modal } from '@/app/components/ui'
import { CloseButton } from '@/app/components/shared/CloseButton'
import { MoreHorizontal, ShieldAlert, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { m as MotionEl } from 'motion/react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { computeProfileBadges, formatMemberDuration } from './profileHelpers'
import type { PublicProfileData } from './profileTypes'

type ModalState = 'loading' | 'loaded' | 'error'

const SIMULATED_LOAD_DELAY_MS = 800

/**
 * Reduced profile card modal showing another user's public identity.
 *
 * Displays avatar, nickname, member duration, compact loyalty, and
 * computed badge chips. No games row, no creators row, no edit controls.
 *
 * @param props.isOpen - Whether the modal is visible
 * @param props.onClose - Callback to close the modal
 * @param props.profile - The public profile data to display
 * @param props.isOwnProfile - When true, hides the block/unblock overflow menu
 * @param props.isChatBlocked - Whether the current user has blocked chat with this user
 * @param props.onToggleChatBlock - Callback to toggle the chat block state
 */
export function OtherUserProfileModal({
  isOpen,
  onClose,
  profile,
  isOwnProfile = false,
  isChatBlocked,
  onToggleChatBlock,
}: {
  isOpen: boolean
  onClose: () => void
  profile: PublicProfileData
  isOwnProfile?: boolean
  isChatBlocked: boolean
  onToggleChatBlock: () => void
}) {
  const [modalState, setModalState] = useState<ModalState>('loading')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const { clearTimeouts: clearLoadTimer, scheduleTimeout: scheduleLoadTimer } = useTimeoutRegistry()

  const startLoading = useCallback(() => {
    setModalState('loading')
    clearLoadTimer()
    scheduleLoadTimer(() => {
      setModalState('loaded')
    }, SIMULATED_LOAD_DELAY_MS)
  }, [clearLoadTimer, scheduleLoadTimer])

  useEffect(() => {
    if (isOpen) {
      setIsMenuOpen(false)
      startLoading()
    } else {
      clearLoadTimer()
    }
    return () => {
      clearLoadTimer()
    }
  }, [isOpen, clearLoadTimer, startLoading])

  useEffect(() => {
    if (!isMenuOpen) return
    const handleOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [isMenuOpen])

  const badges = computeProfileBadges({
    kycVerified: profile.kycVerified,
    emailVerified: profile.emailVerified,
    createdAt: profile.accountCreatedAt,
    hasPlayedGames: profile.hasPlayedGames,
    loyaltyRank: profile.loyaltyRank,
    oauthLinked: profile.oauthLinked,
    isInfluencer: profile.isInfluencer,
    newsletterSubscribed: profile.newsletterSubscribed,
  })

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={false} closeOnBackdropClick closeOnEscape>
      <Modal.Content>
        <div
          data-testid='other-profile-modal'
          className='new-profile-dialog-shell'
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <div className='new-profile-other-profile-content'>
            <CloseButton
              data-testid='other-user-profile-modal-close-modal'
              onClick={onClose}
              className='new-profile-modal-close'
              aria-label='Close modal'
            />
            {modalState === 'loading' && <ProfileLoadingSkeleton />}

            {modalState === 'error' && (
              <section className='new-profile-header-card new-profile-header-card--readonly'>
                <div className='new-profile-error-state'>
                  <p className='new-profile-error-state__text'>Could not load profile</p>
                  <Button data-testid='other-profile-retry' variant='outline-muted' size='sm' onClick={startLoading}>
                    Retry
                  </Button>
                </div>
              </section>
            )}

            {modalState === 'loaded' && (
              <section
                data-testid='other-profile-header-card'
                className='new-profile-header-card new-profile-header-card--readonly'
              >
                <div className='new-profile-header-topbar' ref={menuRef}>
                  <MotionEl.button
                    data-testid='other-user-profile-modal-is-menu-open'
                    type='button'
                    className='new-profile-overflow-button'
                    aria-label='Profile actions'
                    aria-haspopup='menu'
                    aria-expanded={isMenuOpen}
                    onClick={() => {
                      setIsMenuOpen((previous) => !previous)
                    }}
                  >
                    <MoreHorizontal size={18} aria-hidden='true' />
                  </MotionEl.button>

                  {isMenuOpen && (
                    <div
                      data-testid='other-user-profile-modal-menu'
                      className='new-profile-overflow-menu'
                      role='menu'
                      aria-label='Profile actions'
                    >
                      {isOwnProfile ? (
                        <MotionEl.button
                          data-testid='other-profile-menu-item'
                          type='button'
                          className='new-profile-overflow-item'
                          role='menuitem'
                          onClick={() => {
                            setIsMenuOpen(false)
                          }}
                        >
                          Unblock Chat
                        </MotionEl.button>
                      ) : (
                        <MotionEl.button
                          data-testid='other-profile-menu-item'
                          type='button'
                          className='new-profile-overflow-item'
                          role='menuitem'
                          onClick={() => {
                            onToggleChatBlock()
                            setIsMenuOpen(false)
                          }}
                        >
                          {isChatBlocked ? 'Unblock Chat' : 'Block Chat'}
                        </MotionEl.button>
                      )}
                    </div>
                  )}
                </div>

                <AvatarView
                  src={profile.avatarSrc}
                  alt={`${profile.username} avatar`}
                  size={112}
                  align='center'
                  badge={null}
                />

                <div className='new-profile-identity-block'>
                  <h2 data-testid='other-profile-username' className='new-profile-username'>
                    {profile.username}
                  </h2>
                  <p className='new-profile-member-since'>{formatMemberDuration(profile.accountCreatedAt)}</p>
                </div>

                {profile.loyaltyLevelName != null && profile.loyaltyLevelIcon != null && (
                  <div data-testid='other-profile-loyalty-row' className='new-profile-loyalty-row'>
                    <img
                      src={profile.loyaltyLevelIcon}
                      alt=''
                      aria-hidden='true'
                      className='new-profile-loyalty-icon'
                    />
                    <span>{profile.loyaltyLevelName}</span>
                  </div>
                )}

                <div className='new-profile-chip-row'>
                  {isOwnProfile ? (
                    <>
                      <span
                        className='new-profile-chip new-profile-chip--gray'
                        data-testid='other-profile-badge-unverified'
                      >
                        <ShieldAlert size={12} aria-hidden='true' />
                        Unverified
                      </span>
                      <span
                        className='new-profile-chip new-profile-chip--gold'
                        data-testid='other-profile-badge-new-member'
                      >
                        <Sparkles size={12} aria-hidden='true' />
                        New Member
                      </span>
                    </>
                  ) : (
                    badges.map((badge) => {
                      const IconComponent = badge.icon
                      return (
                        <span
                          key={badge.id}
                          className={`new-profile-chip new-profile-chip--${badge.variant}`}
                          data-testid={`other-profile-badge-${badge.id}`}
                        >
                          <IconComponent size={12} aria-hidden='true' />
                          {badge.label}
                        </span>
                      )
                    })
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </Modal.Content>
    </Modal>
  )
}

function ProfileLoadingSkeleton() {
  return (
    <section
      data-testid='other-profile-skeleton'
      className='new-profile-header-card new-profile-header-card--readonly'
      aria-busy='true'
      aria-label='Loading profile'
    >
      <div className='new-profile-skeleton-avatar' />
      <div className='new-profile-identity-block'>
        <div className='new-profile-skeleton-line new-profile-skeleton-line--lg' />
        <div className='new-profile-skeleton-line new-profile-skeleton-line--sm' />
      </div>
      <div className='new-profile-skeleton-line new-profile-skeleton-line--md new-profile-skeleton-line--centered' />
      <div className='new-profile-chip-row'>
        <span className='new-profile-skeleton-chip' />
        <span className='new-profile-skeleton-chip' />
        <span className='new-profile-skeleton-chip' />
      </div>
    </section>
  )
}
