import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { MoreHorizontal, Pencil, ShieldAlert, Sparkles } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import { useBrandId } from '@/app/brands'
import { AvatarEdit, Button, Input } from '@/app/components/ui'
import { GameSwimlane } from '@/app/components/lobby/GameSwimlane'
import { MBLoyaltyWidgetStatus } from '@/app/components/layout/megabonanza/MBLoyaltyWidgetStatus'
import { getLobbyCategoryRoute, getRecentlyPlayedGames } from '@/app/data/getLobbyGames'
import { useProfileDeepLinkActions } from '@/app/stores/profile/useProfileDeepLinkStore'
import { DEFAULT_NICKNAMES_BY_BRAND } from '@/shared/gamification/profileIdentity'
import type { SharedBrandId } from '@/shared/gamification/achievements'
import { MegaBonanzaPublicProfileModal } from './MegaBonanzaPublicProfileModal'

const NICKNAME_STORAGE_KEY = 'mb-profile-nickname'
const NICKNAME_MIN_LENGTH = 3
const NICKNAME_MAX_LENGTH = 20

/** Resolves the saved nickname, falling back to the MegaBonanza brand default. */
function resolveInitialNickname(brandId: string): string {
  const fallback =
    brandId in DEFAULT_NICKNAMES_BY_BRAND
      ? DEFAULT_NICKNAMES_BY_BRAND[brandId as SharedBrandId]
      : DEFAULT_NICKNAMES_BY_BRAND.megabonanza

  if (typeof window === 'undefined') return fallback

  const stored = window.localStorage.getItem(NICKNAME_STORAGE_KEY)?.trim()
  return stored && stored.length > 0 ? stored : fallback
}

/** Validates a candidate nickname, returning an error message or null. */
function validateNickname(candidate: string): string | null {
  const trimmed = candidate.trim()
  if (trimmed.length < NICKNAME_MIN_LENGTH) return `Use at least ${String(NICKNAME_MIN_LENGTH)} characters.`
  if (trimmed.length > NICKNAME_MAX_LENGTH) return `Use at most ${String(NICKNAME_MAX_LENGTH)} characters.`
  return null
}

/**
 * MegaBonanza MVP profile "Me" panel.
 *
 * The shippable profile baseline (the gamified light-tower lives at
 * `/new-profile`). Surfaces only the essentials: a verify-identity tile that
 * routes into the Account tab, editable avatar and nickname, account-age and
 * KYC badges, the redesigned loyalty status widget, and a "Last played games"
 * row adapted from the lobby.
 *
 * @returns MegaBonanza profile Me-tab content.
 *
 * @example
 * ```tsx
 * <MegaBonanzaProfileMe />
 * ```
 */
export function MegaBonanzaProfileMe() {
  const brandId = useBrandId()

  const { setRequestedSection } = useProfileDeepLinkActions()

  const [nickname, setNickname] = useState(() => resolveInitialNickname(brandId))
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState(nickname)
  const [nicknameError, setNicknameError] = useState<string | null>(null)
  const [isOverflowOpen, setIsOverflowOpen] = useState(false)
  const [isPublicProfileOpen, setIsPublicProfileOpen] = useState(false)
  const nicknameInputRef = useRef<HTMLInputElement | null>(null)
  const overflowRef = useRef<HTMLDivElement | null>(null)

  const recentlyPlayed = useMemo(() => getRecentlyPlayedGames(brandId), [brandId])
  const recentlyPlayedHref = getLobbyCategoryRoute(brandId, 'recently-played')

  useEffect(() => {
    if (!isOverflowOpen) return
    const handleOutsideClick = (event: MouseEvent) => {
      if (!overflowRef.current?.contains(event.target as Node)) {
        setIsOverflowOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [isOverflowOpen])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(NICKNAME_STORAGE_KEY, nickname)
  }, [nickname])

  useEffect(() => {
    if (!isEditingNickname) return
    nicknameInputRef.current?.focus()
    nicknameInputRef.current?.select()
  }, [isEditingNickname])

  const handleNicknameEdit = () => {
    setNicknameDraft(nickname)
    setNicknameError(null)
    setIsEditingNickname(true)
  }

  const handleNicknameCancel = () => {
    setNicknameDraft(nickname)
    setNicknameError(null)
    setIsEditingNickname(false)
  }

  const handleNicknameConfirm = () => {
    const validationError = validateNickname(nicknameDraft)
    if (validationError) {
      setNicknameError(validationError)
      return
    }

    setNickname(nicknameDraft.trim())
    setNicknameError(null)
    setIsEditingNickname(false)
  }

  const handleNicknameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleNicknameConfirm()
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      handleNicknameCancel()
    }
  }

  return (
    <div className='mb-profile-me' data-testid='mb-profile-me'>
      <section className='mb-profile-me__identity' aria-label='Player identity'>
        <div className='mb-profile-me__overflow' ref={overflowRef}>
          <MotionEl.button
            type='button'
            className='mb-profile-me__overflow-button'
            data-testid='mb-profile-overflow-button'
            aria-label='Profile quick actions'
            aria-haspopup='menu'
            aria-expanded={isOverflowOpen}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setIsOverflowOpen((previous) => !previous)
            }}
          >
            <MoreHorizontal size={18} aria-hidden='true' />
          </MotionEl.button>

          {isOverflowOpen && (
            <div
              className='mb-profile-me__overflow-menu'
              data-testid='mb-profile-overflow-menu'
              role='menu'
              aria-label='Profile quick actions'
            >
              <MotionEl.button
                type='button'
                className='mb-profile-me__overflow-item'
                data-testid='mb-profile-overflow-account'
                role='menuitem'
                onClick={() => {
                  setIsOverflowOpen(false)
                  setRequestedSection('personal-information')
                }}
              >
                Account settings
              </MotionEl.button>
              <MotionEl.button
                type='button'
                className='mb-profile-me__overflow-item'
                data-testid='mb-profile-overflow-public'
                role='menuitem'
                onClick={() => {
                  setIsOverflowOpen(false)
                  setIsPublicProfileOpen(true)
                }}
              >
                View public profile
              </MotionEl.button>
            </div>
          )}
        </div>

        <AvatarEdit className='mb-profile-me__avatar' displayName={nickname} size={84} align='start' />

        <div className='mb-profile-me__identity-body'>
          {!isEditingNickname ? (
            <div className='mb-profile-me__name-row'>
              <h2 className='mb-profile-me__name' data-testid='mb-profile-nickname'>
                {nickname}
              </h2>
              <MotionEl.button
                type='button'
                className='mb-profile-me__name-edit'
                aria-label='Edit nickname'
                data-testid='mb-profile-edit-nickname'
                whileTap={{ scale: 0.94 }}
                onClick={handleNicknameEdit}
              >
                <Pencil size={14} aria-hidden='true' />
              </MotionEl.button>
            </div>
          ) : (
            <div className='mb-profile-me__name-edit-block'>
              <Input
                ref={nicknameInputRef}
                value={nicknameDraft}
                onChange={(event) => {
                  setNicknameDraft(event.currentTarget.value)
                  if (nicknameError) setNicknameError(null)
                }}
                onKeyDown={handleNicknameKeyDown}
                placeholder='Enter nickname'
                aria-label='Nickname'
                autoComplete='off'
                maxLength={NICKNAME_MAX_LENGTH}
                className='mb-profile-me__name-input'
              />
              {nicknameError && (
                <p className='mb-profile-me__name-error' data-testid='mb-profile-nickname-error'>
                  {nicknameError}
                </p>
              )}
              <div className='mb-profile-me__name-actions'>
                <Button
                  variant='outline-muted'
                  size='xs'
                  data-testid='mb-profile-cancel-nickname'
                  onClick={handleNicknameCancel}
                >
                  Cancel
                </Button>
                <Button variant='cta' size='xs' data-testid='mb-profile-save-nickname' onClick={handleNicknameConfirm}>
                  Save
                </Button>
              </div>
            </div>
          )}

          <div className='mb-profile-me__badges' data-testid='mb-profile-badges'>
            <span className='mb-profile-me__badge' data-kind='age'>
              <Sparkles size={12} aria-hidden='true' />
              New member
            </span>
            <span className='mb-profile-me__badge' data-kind='kyc' data-status='unverified'>
              <ShieldAlert size={12} aria-hidden='true' />
              Unverified
            </span>
          </div>
        </div>
      </section>

      <MBLoyaltyWidgetStatus className='mb-profile-me__loyalty' />

      <GameSwimlane
        title='Last played games'
        products={recentlyPlayed}
        categoryCode='recently-played'
        viewAllText='Show all'
        viewAllHref={recentlyPlayedHref}
      />

      <MegaBonanzaPublicProfileModal
        isOpen={isPublicProfileOpen}
        onClose={() => {
          setIsPublicProfileOpen(false)
        }}
        username={nickname}
      />
    </div>
  )
}

export default MegaBonanzaProfileMe
