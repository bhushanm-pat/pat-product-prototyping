/**
 * InboxNotificationItem - Individual notification card component
 *
 * Based on frontend implementation:
 * - frontend/patrianna-ui-features/packages/inbox-notifications/src/components/internals/Notification/containers/ChainOffersItem/ChainOffersItem.tsx
 * - frontend/patrianna-ui-features/packages/inbox-notifications/src/components/internals/Notification/containers/QuestlinesItem/index.tsx
 *
 * Production layout structure:
 * - Aside (left): Image icon
 * - Content (right): Tag, Timer (optional), Title, Description
 *
 * Data types from production:
 * - OfferChainData: code, displayName, displayNameShort, displayTagline, displayDescription, displayDescriptionShort, iconInbox, expiresAt
 * - QuestlinesType: questlineCode, title, description, displayTagline, image, status, expirationTimestamp
 */

import { isPast } from 'date-fns'
import { m } from 'motion/react'

import type {
  InboxNotification,
  QuestlineNotification,
  ChainOfferNotification,
  LotteryNotification,
  StyleSeriesNotification,
  StreakShieldNotification,
  CoinDropNotification,
  QuestlineNotificationStatus,
  ChainOfferNotificationStatus,
} from '@/app/types/inbox'

const STREAK_SHIELD_MEDALLION_IMAGE = '/assets/images/prototypes/streak-shield/shield-medallion.png'

interface InboxNotificationItemProps {
  notification: InboxNotification
  onClick?: (notification: InboxNotification) => void
  onDelete?: (id: string) => void
}

/**
 * Check if questline is in expired/completed state (for dimming the notification)
 */
function isQuestlineExpired(status: QuestlineNotificationStatus): boolean {
  return ['COMPLETED', 'EXPIRED', 'RETRACTED'].includes(status)
}

/**
 * Check if chain offer is in expired/completed state (for dimming the notification)
 */
function isChainOfferExpired(status: ChainOfferNotificationStatus): boolean {
  return ['COMPLETED', 'EXPIRED', 'RETRACTED', 'REPLACED'].includes(status)
}

/**
 * Calculate remaining time for timer display
 */
function getTimerText(expirationDate: string): string | null {
  const expDate = new Date(expirationDate)
  const now = new Date()

  if (isPast(expDate)) return null

  const diffMs = expDate.getTime() - now.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

  if (diffHours >= 24) {
    const days = Math.floor(diffHours / 24)
    return `${String(days)}d ${String(diffHours % 24)}h left`
  }

  return `${String(diffHours)}h ${String(diffMins)}m left`
}

/**
 * Get status text for expired/completed notifications
 */
function getStatusText(status: QuestlineNotificationStatus | ChainOfferNotificationStatus): string | null {
  switch (status) {
    case 'COMPLETED':
      return 'Completed'
    case 'EXPIRED':
      return 'Expired'
    case 'RETRACTED':
    case 'REPLACED':
      return 'Ended'
    default:
      return null
  }
}

/**
 * Questline Notification Content
 */
function QuestlineContent({ notification }: { notification: QuestlineNotification }) {
  const { data } = notification
  const { title, description, displayTagline, status, expirationTimestamp } = data

  const isExpired = isQuestlineExpired(status)
  const timerText = !isExpired ? getTimerText(expirationTimestamp) : null
  const statusText = isExpired ? getStatusText(status) : null

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label - always at top */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--questline'>{displayTagline || 'QUEST'}</span>
      </div>

      {/* Timer or Status */}
      {timerText && (
        <div className='inbox-notification__timer'>
          <span className='inbox-notification__timer-label' aria-hidden='true'>
            Ends
          </span>
          <span>{timerText}</span>
        </div>
      )}
      {statusText && (
        <div className={`inbox-notification__status-text inbox-notification__status-text--${status.toLowerCase()}`}>
          {statusText}
        </div>
      )}

      {/* Title */}
      <h3 className='inbox-notification__title'>{title}</h3>

      {/* Description */}
      <p className='inbox-notification__description'>{description}</p>
    </div>
  )
}

/**
 * Chain Offer Notification Content
 */
function ChainOfferContent({ notification }: { notification: ChainOfferNotification }) {
  const { data } = notification
  const { displayName, displayDescription, displayTagline, status, expiresAt } = data

  const isExpired = isChainOfferExpired(status)
  const timerText = !isExpired && status === 'ASSIGNED' ? getTimerText(expiresAt) : null
  const statusText = isExpired ? getStatusText(status) : null

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label - always at top */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--chain-offer'>
          {displayTagline || 'CHAIN OFFERS'}
        </span>
      </div>

      {/* Timer or Status */}
      {timerText && (
        <div className='inbox-notification__timer'>
          <span className='inbox-notification__timer-label' aria-hidden='true'>
            Ends
          </span>
          <span>{timerText}</span>
        </div>
      )}
      {statusText && (
        <div className={`inbox-notification__status-text inbox-notification__status-text--${status.toLowerCase()}`}>
          {statusText}
        </div>
      )}

      {/* Title */}
      <h3 className='inbox-notification__title'>{displayName}</h3>

      {/* Description */}
      {displayDescription && <p className='inbox-notification__description'>{displayDescription}</p>}
    </div>
  )
}

/**
 * Lottery Notification Content
 */
function LotteryContent({ notification }: { notification: LotteryNotification }) {
  const { data } = notification
  const { resultType, prizeAmount, position, ticketsUsed, currency } = data

  const isWin = resultType === 'won'
  const title = isWin
    ? `You Won ${position === 1 ? '1st' : position === 2 ? '2nd' : position === 3 ? '3rd' : `${String(position)}th`} Place!`
    : 'Draw Complete'
  const description = isWin
    ? `Congratulations! You won ${String(prizeAmount?.toLocaleString())} ${currency} with ${String(ticketsUsed)} tickets.`
    : `Your ${String(ticketsUsed)} tickets were entered but didn't win this time. Try again!`

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--lottery'>{isWin ? 'WINNER' : 'LOTTERY'}</span>
      </div>

      {/* Title */}
      <h3 className='inbox-notification__title'>{title}</h3>

      {/* Description */}
      <p className='inbox-notification__description'>{description}</p>
    </div>
  )
}

/**
 * Style Series Notification Content
 */
function StyleSeriesContent({ notification }: { notification: StyleSeriesNotification }) {
  const { data } = notification

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--questline'>
          {data.kind === 'invite' ? 'INVITATION' : 'STYLE SERIES'}
        </span>
      </div>

      {/* Title */}
      <h3 className='inbox-notification__title'>{data.title}</h3>

      {/* Description */}
      <p className='inbox-notification__description'>{data.description}</p>
    </div>
  )
}

function StreakShieldContent({ notification }: { notification: StreakShieldNotification }) {
  const { data } = notification

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--questline'>
          {data.kind === 'forge' ? 'SHIELD FORGED' : 'STREAK SAVED'}
        </span>
      </div>

      {/* Title */}
      <h3 className='inbox-notification__title'>{data.title}</h3>

      {/* Description */}
      <p className='inbox-notification__description'>{data.description}</p>
    </div>
  )
}

function CoinDropContent({ notification }: { notification: CoinDropNotification }) {
  const { data } = notification

  return (
    <div className='inbox-notification__content'>
      {/* Tag/Label */}
      <div className='inbox-notification__tags'>
        <span className='inbox-notification__tag inbox-notification__tag--questline'>
          {data.claimed ? 'CLAIMED' : 'COINS DROP'}
        </span>
      </div>

      {/* Title */}
      <h3 className='inbox-notification__title'>{data.title}</h3>

      {/* Description */}
      <p className='inbox-notification__description'>{data.description}</p>
    </div>
  )
}

/**
 * InboxNotificationItem Component
 */
export function InboxNotificationItem({ notification, onClick }: InboxNotificationItemProps) {
  const isUnread = notification.status === 'unread'
  const isQuestline = notification.type === 'questlines'
  const isChainOffer = notification.type === 'offer_chain_instances'
  const isLottery = notification.type === 'lottery'
  const isStyleSeries = notification.type === 'style_series'
  const isStreakShield = notification.type === 'streak_shield'
  const isCoinDrop = notification.type === 'coins_drop'

  // Get image source based on notification type.
  let imageSrc: string
  if (isQuestline) {
    imageSrc = notification.data.image
  } else if (isChainOffer) {
    imageSrc = notification.data.iconInbox
  } else if (isLottery || isStyleSeries || isCoinDrop) {
    imageSrc = notification.data.image
  } else {
    imageSrc = '/assets/images/lottery/lottery-icon.webp' // Fallback
  }

  // Check if notification is expired/completed (for opacity)
  // Lottery notifications are never "expired" in this sense
  const isExpiredOrCompleted = isQuestline
    ? isQuestlineExpired(notification.data.status)
    : isChainOffer
      ? isChainOfferExpired(notification.data.status)
      : false

  const handleClick = () => {
    onClick?.(notification)
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.2 }}
      className='inbox-notification-wrapper'
    >
      <m.button
        data-testid='inbox-notification-item-click'
        type='button'
        className={`inbox-notification ${isUnread ? 'inbox-notification--unread' : ''} ${isExpiredOrCompleted ? 'inbox-notification--expired' : ''}`}
        onClick={handleClick}
      >
        {/* Aside: Icon/Image */}
        <div className='inbox-notification__aside'>
          <div className='inbox-notification__icon-container'>
            {isStreakShield ? (
              <img src={STREAK_SHIELD_MEDALLION_IMAGE} alt='' className='inbox-notification__icon' />
            ) : (
              <img src={imageSrc} alt='' className='inbox-notification__icon' />
            )}
          </div>
        </div>

        {/* Content based on notification type */}
        {isQuestline && <QuestlineContent notification={notification} />}
        {isChainOffer && <ChainOfferContent notification={notification} />}
        {isLottery && <LotteryContent notification={notification} />}
        {isStyleSeries && <StyleSeriesContent notification={notification} />}
        {isStreakShield && <StreakShieldContent notification={notification} />}
        {isCoinDrop && <CoinDropContent notification={notification} />}
      </m.button>
    </m.div>
  )
}

export default InboxNotificationItem
