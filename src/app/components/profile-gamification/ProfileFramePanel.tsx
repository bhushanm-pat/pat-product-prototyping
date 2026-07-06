import { ChevronDown } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import { FramePicker, FramedAvatar } from '@/app/components/series-frames'
import { SERIES_FRAMES, type SeriesFrameId } from '@/app/data/prototypes/seriesFrames'

interface ProfileFramePanelProps {
  avatarSrc: string
  equippedFrame: SeriesFrameId | null
  equippedFrameLabel: string
  frameProgressLabel: string
  isBadgeFirst: boolean
  isOpen: boolean
  onToggle: () => void
  prefersReducedMotion: boolean | null
  unlockedFrames: readonly SeriesFrameId[]
}

/**
 * Compact avatar-frame summary with optional inline frame picker.
 */
export function ProfileFramePanel({
  avatarSrc,
  equippedFrame,
  equippedFrameLabel,
  frameProgressLabel,
  isBadgeFirst,
  isOpen,
  onToggle,
  prefersReducedMotion,
  unlockedFrames,
}: ProfileFramePanelProps) {
  return (
    <div className='profile-gamification__frames'>
      <button
        type='button'
        className='profile-gamification__frame-toggle'
        data-testid='profile-frame-toggle'
        aria-expanded={isOpen}
        aria-controls='profile-frame-picker'
        onClick={onToggle}
      >
        <FramedAvatar src={avatarSrc} frameId={equippedFrame} size={44} />
        <span className='profile-gamification__frame-copy'>
          <span className='profile-gamification__frame-title'>Avatar frame</span>
          <span className='profile-gamification__frame-meta'>
            {equippedFrameLabel} · {frameProgressLabel}
          </span>
        </span>
        {unlockedFrames.length > 0 ? (
          <span className='profile-gamification__frame-prizes' aria-hidden='true'>
            {SERIES_FRAMES.map((frame) => (
              <span
                key={frame.id}
                className='profile-gamification__frame-prize'
                data-unlocked={unlockedFrames.includes(frame.id) ? 'true' : 'false'}
              >
                <FramedAvatar src={avatarSrc} frameId={frame.id} size={32} />
              </span>
            ))}
          </span>
        ) : null}
        <ChevronDown className='profile-gamification__frame-chevron' size={16} aria-hidden='true' />
      </button>

      {isOpen ? (
        <MotionEl.div
          id='profile-frame-picker'
          className='profile-gamification__frame-picker'
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.16, ease: 'easeOut' }}
        >
          <FramePicker variant={isBadgeFirst ? 'compact' : 'full'} />
        </MotionEl.div>
      ) : null}
    </div>
  )
}
