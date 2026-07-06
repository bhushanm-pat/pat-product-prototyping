import { useState } from 'react'
import { m as MotionEl } from 'motion/react'

import { Accordion, AvatarEdit, Button } from '@/app/components/ui'
import { useTemporaryValue } from '@/app/hooks/useTemporaryValue'
import type { Creator } from '@/app/types/creator'
import { writeClipboardText } from '@/app/utils/clipboard'
import { logger } from '@/shared/logger'
import { sx } from '@/shared/utils/sx'

interface ProfileHeaderProps {
  canUploadAvatar: boolean
  creator: Creator
  onEditDescription: () => void
}

/**
 * Avatar, name, handle, description, and profile preview actions.
 */
export function ProfileHeader({ creator, canUploadAvatar, onEditDescription }: ProfileHeaderProps) {
  return (
    <div className='creator-profile-header'>
      <div className='creator-avatar-container'>
        <AvatarEdit displayName={creator.displayName} canUpload={canUploadAvatar} size={70} align='start' />
      </div>

      <div className='creator-profile-header-info'>
        <div className='creator-display-name-container'>
          <h1 className='creator-display-name'>{creator.displayName}</h1>
        </div>

        <p className='creator-handle'>{creator.handle}</p>
        <p className='creator-description'>{creator.description}</p>

        <div className='creator-action-buttons'>
          <MotionEl.button
            data-testid='creator-profile-page-edit-description'
            type='button'
            className='creator-header-button'
            onClick={onEditDescription}
          >
            Edit Description
          </MotionEl.button>
          <MotionEl.button
            data-testid='creator-profile-page-log'
            type='button'
            className='creator-header-button creator-header-button--preview'
            onClick={() => {
              logger.warn('[Mock] Preview Profile')
            }}
          >
            Preview Profile
          </MotionEl.button>
          <MotionEl.button
            data-testid='creator-profile-page-log-2'
            type='button'
            className='creator-header-button creator-header-button--preview'
            onClick={() => {
              logger.warn('[Mock] Preview Stream')
            }}
          >
            Preview Stream
          </MotionEl.button>
        </div>
      </div>
    </div>
  )
}

/**
 * Creator test-mode toggle shown above profile stats.
 */
export function TestModeSwitcher() {
  const [isTestMode, setIsTestMode] = useState(false)

  return (
    <div className='creator-test-mode'>
      <div className='creator-test-mode__content'>
        <span className='creator-test-mode__label'>Test Mode</span>
        <span className='creator-test-mode__description'>When enabled, your stream will only be visible to you</span>
      </div>
      <MotionEl.button
        data-testid='creator-profile-page-is-test-mode'
        type='button'
        onClick={() => {
          setIsTestMode(!isTestMode)
        }}
        style={sx({
          width: 48,
          height: 28,
          borderRadius: 14,
          background: isTestMode ? 'var(--color-green-500)' : 'var(--creator-base10)',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          transition: 'background 0.2s',
          flexShrink: 0,
        })}
      >
        <span
          style={sx({
            position: 'absolute',
            top: 2,
            left: isTestMode ? 22 : 2,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'white',
            transition: 'left 0.2s',
          })}
        />
      </MotionEl.button>
    </div>
  )
}

interface EarningsSectionProps {
  earnings: string
  monthLabel: string
  onViewHistory: () => void
}

/**
 * Estimated monthly earnings panel with payment support and deal-history entry points.
 */
export function EarningsSection({ earnings, monthLabel, onViewHistory }: EarningsSectionProps) {
  return (
    <div className='creator-earnings'>
      <div className='creator-earnings__title'>Earnings</div>
      <div className='creator-earnings__subtitle'>Estimated for {monthLabel}</div>
      <span className='creator-earnings__value'>${earnings}</span>
      <div className='creator-earnings__footer'>
        <MotionEl.button
          data-testid='creator-profile-page-view-history'
          type='button'
          className='creator-info-link creator-info-link--sm'
          onClick={onViewHistory}
        >
          View Deal History
        </MotionEl.button>
        <a href='/creators/how-to-payment' className='creator-info-link creator-info-link--sm'>
          How to get paid?
          <img src='/assets/images/icons/external-link.svg' alt='' width={14} height={14} />
        </a>
      </div>
    </div>
  )
}

/**
 * Streaming URL/key panel with clipboard feedback.
 */
export function StreamKeysAccordion() {
  const { value: copiedKey, setTemporaryValue: showCopiedKey } = useTemporaryValue<string | null>(null, {
    durationMs: 2000,
  })

  const handleCopy = (key: string, value: string) => {
    void writeClipboardText(value)
    showCopiedKey(key)
  }

  const streamKeys = [
    { label: 'Stream URL', value: 'rtmp://live.playfame.com/live' },
    { label: 'Stream Key', value: '************************' },
  ]

  return (
    <Accordion title='Stream Keys & URLs'>
      <div className='creator-stream-keys-content'>
        {streamKeys.map((item) => (
          <div key={item.label} className='creator-stream-info'>
            <div className='creator-stream-info__text'>
              <span className='creator-stream-info__top'>{item.label}</span>
              <span className='creator-stream-info__bottom'>••••••••••••••••</span>
            </div>
            <Button
              data-testid='creator-profile-page-copy'
              variant='outline'
              size='sm'
              onClick={() => {
                handleCopy(item.label, item.value)
              }}
            >
              {copiedKey === item.label ? '✓ Copied' : 'Copy'}
            </Button>
          </div>
        ))}
        <div className='creator-how-to-stream'>
          <a
            data-testid='creator-profile-page-a'
            href='#'
            className='creator-info-link creator-info-link--md'
            onClick={(e) => {
              e.preventDefault()
              logger.warn('[Mock] How to Stream')
            }}
          >
            How to Stream
            <img src='/assets/images/icons/external-link.svg' alt='' width={16} height={16} />
          </a>
        </div>
      </div>
    </Accordion>
  )
}

/**
 * Scheduled livestream list and local add/edit/delete mock actions.
 */
export function LivestreamAccordion() {
  const scheduledStreams = [
    { date: 'Jan 15, 2026 at 7:00 PM', duration: '2 hours' },
    { date: 'Jan 18, 2026 at 8:00 PM', duration: '3 hours' },
  ]

  return (
    <Accordion title='Schedule Livestream'>
      <div style={sx({ display: 'flex', flexDirection: 'column', gap: 'var(--creator-spacing-8)' })}>
        {scheduledStreams.map((stream) => (
          <div key={stream.date} className='creator-stream-info'>
            <div className='creator-stream-info__text'>
              <span className='creator-stream-info__top'>{stream.date}</span>
              <span className='creator-stream-info__bottom'>{stream.duration}</span>
            </div>
            <div className='creator-stream-info__actions'>
              <MotionEl.button
                data-testid='creator-profile-page-log-3'
                type='button'
                onClick={() => {
                  logger.warn('[Mock] Edit stream')
                }}
                className='creator-icon-button'
              >
                <img src='/assets/images/icons/pencil.svg' alt='Edit' width={18} height={18} />
              </MotionEl.button>
              <MotionEl.button
                data-testid='creator-profile-page-log-4'
                type='button'
                onClick={() => {
                  logger.warn('[Mock] Delete stream')
                }}
                className='creator-icon-button'
              >
                <img src='/assets/images/icons/trash.svg' alt='Delete' width={18} height={18} />
              </MotionEl.button>
            </div>
          </div>
        ))}
        <Button
          data-testid='creator-profile-page-log-5'
          variant='outline'
          size='sm'
          onClick={() => {
            logger.warn('[Mock] Add new stream')
          }}
          style={sx({ alignSelf: 'flex-end' })}
        >
          Add New Stream
        </Button>
      </div>
    </Accordion>
  )
}

/**
 * Primary creator giveaway action.
 */
export function GiveawayButton() {
  return (
    <Button
      data-testid='creator-profile-page-log-6'
      variant='action'
      size='md'
      fullWidth
      onClick={() => {
        logger.warn('[Mock] Create Giveaway')
      }}
    >
      Create Giveaway
    </Button>
  )
}
