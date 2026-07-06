import { Check, Lock } from 'lucide-react'

import { SERIES_FRAMES } from '@/app/data/prototypes/seriesFrames'
import {
  useCosmeticsActions,
  useEquippedFrame,
  useUnlockedFrames,
} from '@/app/stores/features/prototypes/useCosmeticsStore'
import { FramedAvatar } from './FramedAvatar'
import { useMyAvatarSrc } from './useMyAvatarSrc'

interface FramePickerProps {
  variant?: 'full' | 'compact'
}

/**
 * Inline frame chooser: every frame visible with its honest unlock rule;
 * locked frames are never buyable — recognition only. Equip/unequip is free.
 */
export function FramePicker({ variant = 'full' }: FramePickerProps) {
  const avatarSrc = useMyAvatarSrc()
  const unlocked = useUnlockedFrames()
  const equipped = useEquippedFrame()
  const { equipFrame } = useCosmeticsActions()
  const unlockedFrames = SERIES_FRAMES.filter((frame) => unlocked.includes(frame.id))
  const lockedFrames = SERIES_FRAMES.filter((frame) => !unlocked.includes(frame.id))

  if (variant === 'compact') {
    if (unlockedFrames.length === 0) {
      return (
        <div className='series-frame-picker series-frame-picker--compact' data-testid='series-frame-picker'>
          <div className='series-frame-picker__empty'>
            <span className='series-frame-picker__locked-medal' aria-hidden='true'>
              <FramedAvatar src={avatarSrc} frameId='finisher' size={38} />
              <Lock size={12} />
            </span>
            <span>Complete a Style Series week to earn your first frame.</span>
          </div>
        </div>
      )
    }

    return (
      <div className='series-frame-picker series-frame-picker--compact' data-testid='series-frame-picker'>
        <div className='series-frame-picker__compact-options' aria-label='Unlocked frame choices'>
          <button
            type='button'
            className={`series-frame-picker__compact-option${equipped === null ? ' series-frame-picker__compact-option--active' : ''}`}
            data-testid='series-frame-option-none'
            aria-label='No frame'
            onClick={() => {
              equipFrame(null)
            }}
          >
            <FramedAvatar src={avatarSrc} frameId={null} size={42} />
            {equipped === null ? <Check size={13} aria-label='Equipped' /> : null}
          </button>

          {unlockedFrames.map((frame) => {
            const isEquipped = equipped === frame.id
            return (
              <button
                key={frame.id}
                type='button'
                className={`series-frame-picker__compact-option${isEquipped ? ' series-frame-picker__compact-option--active' : ''}`}
                data-testid={`series-frame-option-${frame.id}`}
                aria-label={frame.label}
                onClick={() => {
                  equipFrame(frame.id)
                }}
              >
                <FramedAvatar src={avatarSrc} frameId={frame.id} size={42} />
                {isEquipped ? <Check size={13} aria-label='Equipped' /> : null}
              </button>
            )
          })}
        </div>

        {lockedFrames.length > 0 ? (
          <div
            className='series-frame-picker__locked-preview'
            aria-label={`${String(lockedFrames.length)} locked frames`}
          >
            {lockedFrames.map((frame) => (
              <span key={frame.id} className='series-frame-picker__locked-medal' title={frame.label}>
                <FramedAvatar src={avatarSrc} frameId={frame.id} size={42} />
                <Lock size={12} aria-label={`${frame.label} locked`} />
              </span>
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className='series-frame-picker' data-testid='series-frame-picker'>
      <button
        type='button'
        className={`series-frame-picker__option${equipped === null ? ' series-frame-picker__option--active' : ''}`}
        data-testid='series-frame-option-none'
        onClick={() => {
          equipFrame(null)
        }}
      >
        <FramedAvatar src={avatarSrc} frameId={null} size={48} />
        <span className='series-frame-picker__copy'>
          <span className='series-frame-picker__label'>No frame</span>
        </span>
        {equipped === null ? <Check size={14} aria-label='Equipped' /> : null}
      </button>

      {SERIES_FRAMES.map((frame) => {
        const isUnlocked = unlocked.includes(frame.id)
        const isEquipped = equipped === frame.id
        return (
          <button
            key={frame.id}
            type='button'
            className={`series-frame-picker__option${isEquipped ? ' series-frame-picker__option--active' : ''}${isUnlocked ? '' : ' series-frame-picker__option--locked'}`}
            data-testid={`series-frame-option-${frame.id}`}
            disabled={!isUnlocked}
            onClick={() => {
              equipFrame(frame.id)
            }}
          >
            <FramedAvatar src={avatarSrc} frameId={frame.id} size={48} />
            <span className='series-frame-picker__copy'>
              <span className='series-frame-picker__label'>{frame.label}</span>
              {!isUnlocked ? <span className='series-frame-picker__rule'>{frame.rule}</span> : null}
            </span>
            {isEquipped ? <Check size={14} aria-label='Equipped' /> : null}
            {!isUnlocked ? <Lock size={13} aria-label='Locked' /> : null}
          </button>
        )
      })}
    </div>
  )
}
