/**
 * MegaBonanzaPublicProfileModal — read-only "public profile" popup.
 *
 * Shows how the player's profile appears to others: avatar, nickname,
 * member-since, current loyalty tier, and status chips. MegaBonanza has no
 * chat, so — unlike the PlayFame gamified profile popup — there is deliberately
 * no block/unblock action and no overflow ("...") menu here.
 *
 * @see src/app/pages/NewProfilePage/components/OtherUserProfileModal.tsx (PlayFame reference)
 */

import '@/app/styles/pages/profile-page.css'
import { useMemo } from 'react'
import { ShieldAlert, Sparkles } from 'lucide-react'

import { AvatarView, Modal } from '@/app/components/ui'
import {
  DEFAULT_AVATAR_ID,
  DEFAULT_AVATAR_SRC,
  findAvatarOptionById,
  useResolvableAvatarSets,
  type AvatarOption,
} from '@/app/data/userAvatarPresets'
import { useUserAvatarData } from '@/app/stores/features/useUserAvatarStore'
import { getMockMBLoyaltyState } from '@/app/data/mbLoyaltyTiers'

/** Mock account age for the demo MegaBonanza user (matches the "New member" badge). */
const MOCK_MEMBER_SINCE_DAYS = 2

interface MegaBonanzaPublicProfileModalProps {
  isOpen: boolean
  onClose: () => void
  /** Current player nickname, shown as the public display name. */
  username: string
}

/** Formats a short, friendly account-age string. */
function formatMemberSince(days: number): string {
  if (days < 1) return 'Joined today'
  if (days < 30) return `Member for ${String(days)} day${days === 1 ? '' : 's'}`
  const months = Math.floor(days / 30)
  if (months < 12) return `Member for ${String(months)} month${months === 1 ? '' : 's'}`
  const years = Math.floor(months / 12)
  return `Member for ${String(years)} year${years === 1 ? '' : 's'}`
}

/**
 * Renders the MegaBonanza read-only public profile popup.
 * @param props - Component props
 * @returns Public profile modal
 */
export function MegaBonanzaPublicProfileModal({ isOpen, onClose, username }: MegaBonanzaPublicProfileModalProps) {
  const { selectedAvatarId, uploadedAvatars, unlockedAvatarIds } = useUserAvatarData()

  const uploadedOptions = useMemo<AvatarOption[]>(
    () => uploadedAvatars.map((avatar) => ({ id: avatar.id, label: avatar.label, src: avatar.src })),
    [uploadedAvatars],
  )
  const avatarSets = useResolvableAvatarSets(uploadedOptions, unlockedAvatarIds)
  const activeAvatar =
    findAvatarOptionById(avatarSets, selectedAvatarId) ?? findAvatarOptionById(avatarSets, DEFAULT_AVATAR_ID)
  const avatarSrc = activeAvatar?.src ?? DEFAULT_AVATAR_SRC

  const loyalty = useMemo(() => getMockMBLoyaltyState(), [])
  const memberSince = formatMemberSince(MOCK_MEMBER_SINCE_DAYS)

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton closeOnBackdropClick closeOnEscape>
      <Modal.Content className='p-0'>
        <section className='mb-public-profile' data-testid='mb-public-profile-modal'>
          <AvatarView src={avatarSrc} alt={`${username} avatar`} size={104} align='center' badge={null} />

          <div className='mb-public-profile__identity'>
            <h2 className='mb-public-profile__name' data-testid='mb-public-profile-name'>
              {username}
            </h2>
            <p className='mb-public-profile__since'>{memberSince}</p>
          </div>

          <div className='mb-public-profile__loyalty'>
            <img src={loyalty.current.image} alt='' aria-hidden='true' className='mb-public-profile__loyalty-icon' />
            <span>{loyalty.current.name}</span>
          </div>

          <div className='mb-public-profile__chips'>
            <span className='mb-public-profile__chip mb-public-profile__chip--gray'>
              <ShieldAlert size={12} aria-hidden='true' />
              Unverified
            </span>
            <span className='mb-public-profile__chip mb-public-profile__chip--gold'>
              <Sparkles size={12} aria-hidden='true' />
              New member
            </span>
          </div>
        </section>
      </Modal.Content>
    </Modal>
  )
}

MegaBonanzaPublicProfileModal.displayName = 'MegaBonanzaPublicProfileModal'
