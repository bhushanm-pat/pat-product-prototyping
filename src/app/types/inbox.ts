/**
 * Inbox Notification Types
 *
 * Based on native app implementation:
 * - native/playfame-app/src/screens/NotificationsScreen/notifications/OfferChainNotification.tsx
 * - native/playfame-app/src/screens/NotificationsScreen/notifications/QuestlinesNotification.tsx
 *
 * And frontend implementation:
 * - frontend/patrianna-ui-features/packages/inbox-notifications/src/types/questlines.ts
 * - frontend/patrianna-ui-features/packages/chain-offers/open-api-types/offerchain/client/models/OfferChainInstanceInfo.ts
 */

/**
 * Notification read/unread status
 */
export type NotificationStatus = 'read' | 'unread'

/**
 * Base notification interface with common fields
 */
interface BaseNotification {
  /** Unique notification ID */
  id: string
  /** Timestamp when notification was created */
  createdAt: string
  /** Read/unread status */
  status: NotificationStatus
}

/**
 * Questline notification status
 * Based on: frontend/patrianna-ui-features/packages/inbox-notifications/src/types/questlines.ts
 */
export type QuestlineNotificationStatus = 'IN_PROGRESS' | 'UNCLAIMED' | 'COMPLETED' | 'EXPIRED' | 'RETRACTED'

/**
 * Questline inbox notification data
 * Based on native: AccountNotificationQuestlines
 */
export interface QuestlineNotificationData {
  /** Questline code identifier */
  questlineCode: string
  /** Title displayed in notification */
  title: string
  /** Description text */
  description: string
  /** Display tagline (label badge) */
  displayTagline?: string
  /** Icon/image URL for the notification */
  image: string
  /** Questline status */
  status: QuestlineNotificationStatus
  /** Expiration timestamp (ISO string) */
  expirationTimestamp: string
}

/**
 * Questline inbox notification
 */
export interface QuestlineNotification extends BaseNotification {
  type: 'questlines'
  data: QuestlineNotificationData
}

/**
 * Chain offer notification status
 * Based on: OfferChainInstanceInfo.status
 */
export type ChainOfferNotificationStatus = 'SCHEDULED' | 'ASSIGNED' | 'COMPLETED' | 'EXPIRED' | 'RETRACTED' | 'REPLACED'

/**
 * Chain offer inbox notification data
 * Based on native: AccountNotificationOfferChain
 */
export interface ChainOfferNotificationData {
  /** Chain offer code identifier */
  code: string
  /** Display name for the notification */
  displayName: string
  /** Display tagline (label badge) */
  displayTagline?: string
  /** Description text */
  displayDescription?: string
  /** Icon/image URL for inbox (60x60) */
  iconInbox: string
  /** Chain offer status */
  status: ChainOfferNotificationStatus
  /** Expiration timestamp (ISO string) */
  expiresAt: string
}

/**
 * Chain offer inbox notification
 */
export interface ChainOfferNotification extends BaseNotification {
  type: 'offer_chain_instances'
  data: ChainOfferNotificationData
}

/**
 * Lottery draw notification data
 */
export interface LotteryNotificationData {
  /** Unique draw/period ID */
  periodId: string
  /** Result type: won, lost, or not_participated */
  resultType: 'won' | 'lost' | 'not_participated'
  /** If won, the prize amount */
  prizeAmount?: number
  /** If won, the position (1-10) */
  position?: number
  /** Currency type */
  currency: 'SC' | 'GC'
  /** Number of tickets the user had */
  ticketsUsed: number
  /** Draw timestamp */
  drawTime: string
  /** Icon/image URL for the notification */
  image: string
}

/**
 * Lottery draw inbox notification
 */
export interface LotteryNotification extends BaseNotification {
  type: 'lottery'
  data: LotteryNotificationData
}

/**
 * Style Series notification kind
 */
export type StyleSeriesNotificationKind = 'invite' | 'results' | 'series_final'

/**
 * Style Series inbox notification data (event-based, like lottery)
 */
export interface StyleSeriesNotificationData {
  /** Brand the series week belongs to */
  brandId: string
  /** ISO week key, e.g. "2026-W23" */
  weekKey: string
  /** What happened: weekly invite, banked stage results, or the series final */
  kind: StyleSeriesNotificationKind
  /** Title displayed in notification */
  title: string
  /** Description text */
  description: string
  /** Icon/image URL for the notification */
  image: string
}

/**
 * Style Series inbox notification
 */
export interface StyleSeriesNotification extends BaseNotification {
  type: 'style_series'
  data: StyleSeriesNotificationData
}

/**
 * Streak Shield notification kind
 */
export type StreakShieldNotificationKind = 'forge' | 'save'

/**
 * Streak Shield inbox notification data (event-based, like lottery)
 */
export interface StreakShieldNotificationData {
  /** What happened: shield forged, or shield consumed to save the streak */
  kind: StreakShieldNotificationKind
  /** Preserved streak day position (save notifications only) */
  day?: number
  /** Title displayed in notification */
  title: string
  /** Description text */
  description: string
}

/**
 * Streak Shield inbox notification
 */
export interface StreakShieldNotification extends BaseNotification {
  type: 'streak_shield'
  data: StreakShieldNotificationData
}

/**
 * Coin Drop inbox notification data (event-based, like lottery).
 * Mirrors production `coins_drop` category (docs/features/coin-drop.md):
 * a CRM/admin-granted reward the player claims from the inbox.
 */
export interface CoinDropNotificationData {
  /** Manual-reward event code (idempotency key, equals the notification id) */
  code: string
  /** Brand the drop was granted on */
  brandId: string
  /** Gold Coin amount granted (0 when none) */
  gcAmount: number
  /** Free SC amount granted (0 when none) */
  scAmount: number
  /** Whether the player already claimed this drop */
  claimed: boolean
  /** Title displayed in notification */
  title: string
  /** Description text */
  description: string
  /** Icon/image URL for the notification */
  image: string
}

/**
 * Coin Drop inbox notification
 */
export interface CoinDropNotification extends BaseNotification {
  type: 'coins_drop'
  data: CoinDropNotificationData
}

/**
 * Union type for all inbox notification types
 */
export type InboxNotification =
  | QuestlineNotification
  | ChainOfferNotification
  | LotteryNotification
  | StyleSeriesNotification
  | StreakShieldNotification
  | CoinDropNotification

/**
 * Category code for notification type filtering
 */
export type NotificationCategoryCode = InboxNotification['type']

/**
 * Checks whether an inbox notification is a questline notification.
 *
 * @param notification - Inbox notification to narrow.
 * @returns `true` when the notification is a questline notification.
 */
export function isQuestlineNotification(notification: InboxNotification): notification is QuestlineNotification {
  return notification.type === 'questlines'
}

/**
 * Checks whether an inbox notification is a chain-offer notification.
 *
 * @param notification - Inbox notification to narrow.
 * @returns `true` when the notification is a chain-offer notification.
 */
export function isChainOfferNotification(notification: InboxNotification): notification is ChainOfferNotification {
  return notification.type === 'offer_chain_instances'
}

/**
 * Checks whether an inbox notification is a lottery notification.
 *
 * @param notification - Inbox notification to narrow.
 * @returns `true` when the notification is a lottery notification.
 */
export function isLotteryNotification(notification: InboxNotification): notification is LotteryNotification {
  return notification.type === 'lottery'
}

/**
 * Checks whether an inbox notification is a Style Series notification.
 *
 * @param notification - Inbox notification to narrow.
 * @returns `true` when the notification is a Style Series notification.
 */
export function isStyleSeriesNotification(notification: InboxNotification): notification is StyleSeriesNotification {
  return notification.type === 'style_series'
}

/**
 * Checks whether an inbox notification is a Coin Drop notification.
 *
 * @param notification - Inbox notification to narrow.
 * @returns `true` when the notification is a Coin Drop notification.
 */
export function isCoinDropNotification(notification: InboxNotification): notification is CoinDropNotification {
  return notification.type === 'coins_drop'
}
