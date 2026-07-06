import { Check, Pencil } from 'lucide-react'

import { FramedAvatar } from '@/app/components/series-frames'
import { AvatarEdit, Button, Input } from '@/app/components/ui'
import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'

interface ProfileIdentityFacts {
  achievementTotalCount: number
  achievementUnlockedCount: number
  collectionPercent: number
  packCount: number
}

interface ProfileIdentityHeroProps {
  avatarSrc: string
  defaultNickname: string
  draftNickname: string
  equippedFrame: SeriesFrameId | null
  facts: ProfileIdentityFacts
  isEditingNickname: boolean
  nickname: string
  nicknameError: string | null
  onDraftNicknameChange: (nickname: string) => void
  onEditNickname: () => void
  onSaveNickname: () => void
}

/**
 * Avatar, nickname editing, and headline progress summary for the profile card.
 */
export function ProfileIdentityHero({
  avatarSrc,
  defaultNickname,
  draftNickname,
  equippedFrame,
  facts,
  isEditingNickname,
  nickname,
  nicknameError,
  onDraftNicknameChange,
  onEditNickname,
  onSaveNickname,
}: ProfileIdentityHeroProps) {
  return (
    <div className='profile-gamification__hero'>
      <div className='profile-gamification__identity'>
        <div className='profile-gamification__avatar-wrap'>
          <div className='profile-gamification__avatar-shell'>
            <FramedAvatar src={avatarSrc} frameId={equippedFrame} size={60} alt={`${nickname} avatar`} />
            <AvatarEdit
              className='profile-gamification__avatar-edit-control'
              displayName={nickname}
              canUpload={false}
              size={60}
              align='start'
            />
          </div>
        </div>

        <div className='profile-gamification__copy'>
          <p className='profile-gamification__eyebrow'>Player profile</p>
          {isEditingNickname ? (
            <div className='profile-gamification__edit-row'>
              <Input
                value={draftNickname}
                placeholder={defaultNickname}
                error={nicknameError ?? undefined}
                aria-label='Nickname'
                onChange={(event) => {
                  onDraftNicknameChange(event.currentTarget.value)
                }}
              />
              <Button
                data-testid='player-identity-save-nickname'
                type='button'
                size='xs'
                variant='cta'
                className='profile-gamification__icon-button'
                aria-label='Save nickname'
                onClick={onSaveNickname}
              >
                <Check size={15} aria-hidden='true' />
              </Button>
            </div>
          ) : (
            <div className='profile-gamification__name-row'>
              <h2 className='profile-gamification__name'>{nickname}</h2>
              <Button
                data-testid='player-identity-edit-nickname'
                type='button'
                size='xs'
                variant='ghost'
                className='profile-gamification__edit-button'
                aria-label='Edit nickname'
                onClick={onEditNickname}
              >
                <Pencil size={14} aria-hidden='true' />
              </Button>
            </div>
          )}
          <p className='profile-gamification__summary-line' aria-label='Profile progress summary'>
            <strong>{facts.collectionPercent}% Album</strong>
            <span aria-hidden='true'>·</span>
            <span>{facts.packCount} packs</span>
            <span aria-hidden='true'>·</span>
            <span>
              {facts.achievementUnlockedCount}/{facts.achievementTotalCount} badges
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
