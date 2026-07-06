/**
 * Inbox Notifications Data Getter
 *
 * Generates inbox notifications from explicit chain offer and questline registry snapshots.
 * Based on native app implementation:
 * - native/playfame-app/src/screens/NotificationsScreen/notifications/OfferChainNotification.tsx
 * - native/playfame-app/src/screens/NotificationsScreen/notifications/QuestlinesNotification.tsx
 *
 * Backend reference:
 * - backend/engagement-crm-service/quest/worker/server/src/main/java/quest/worker/job/QuestlineUpdateNotificationJob.java
 * - backend/payment/server-api-common/src/main/java/payment/model/InboxNotificationStatusSpec.java
 *
 * Status mappings:
 * - Chain Offer: SCHEDULED/ASSIGNED/COMPLETED/EXPIRED/RETRACTED/REPLACED
 * - Questline: not_started/in_progress/unclaimed/claimed/completed/expired/replaced/retracted
 * - Inbox Notification: UNREAD/READ/CLAIMED/EXPIRED/REMOVED/UNAVAILABLE
 */

import type {
  InboxNotification,
  ChainOfferNotification,
  QuestlineNotification,
  ChainOfferNotificationStatus,
  QuestlineNotificationStatus,
} from '@/app/types/inbox'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import { calculatePhase } from '@/app/questline-simulator/utils/calculatePhase'
import { coalesce } from '@/shared/utils/guards'

/** Registry item snapshot used to derive inbox notifications without reading stores. */
export interface InboxNotificationRegistrySnapshot {
  chainOffers: ReadonlyMap<string, ActiveChainOffer>
  questlines: ReadonlyMap<string, ActiveQuestline>
}

/**
 * Orders inbox notifications newest-first without mutating the input array.
 */
export function orderInboxNotificationsByCreatedAtDesc(
  notifications: readonly InboxNotification[],
): InboxNotification[] {
  return [...notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

/**
 * Determine chain offer notification status based on offer state
 */
function getChainOfferNotificationStatus(offer: ActiveChainOffer, nowMs: number): ChainOfferNotificationStatus {
  // Check if expired
  if (nowMs > offer.expiresAt) {
    return 'EXPIRED'
  }

  // Check if all items are claimed
  if (offer.completed) {
    return 'COMPLETED'
  }

  // Active offer
  return 'ASSIGNED'
}

/**
 * Determine notification read status based on offer/questline status
 * New/active items are unread, completed/expired are read
 */
function getNotificationReadStatus(
  status: ChainOfferNotificationStatus | QuestlineNotificationStatus,
): 'read' | 'unread' {
  const activeStatuses = ['ASSIGNED', 'IN_PROGRESS', 'UNCLAIMED', 'SCHEDULED']
  return activeStatuses.includes(status) ? 'unread' : 'read'
}

/**
 * Generate chain offer notification from active offer
 */
function createChainOfferNotificationFromOffer(
  offerId: string,
  offer: ActiveChainOffer,
  nowMs: number,
): ChainOfferNotification {
  const status = getChainOfferNotificationStatus(offer, nowMs)

  return {
    id: `notif-chain-${offerId}`,
    type: 'offer_chain_instances',
    status: getNotificationReadStatus(status),
    createdAt: new Date(offer.startedAt).toISOString(),
    data: {
      code: offerId,
      displayName: offer.config.displayName ?? 'Chain Offer',
      displayTagline: offer.config.displayTagline ?? 'CHAIN OFFERS',
      displayDescription: offer.config.displayDescription ?? 'Unlock exclusive deals one step at a time!',
      iconInbox: '/assets/images/home-features/Chain Offer.webp',
      status,
      expiresAt: new Date(offer.expiresAt).toISOString(),
    },
  }
}

/**
 * Determine questline overall status for notification
 */
function getQuestlineNotificationStatus(questline: ActiveQuestline, nowMs: number): QuestlineNotificationStatus {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    coalesce(questline.config.claimWindowMinutes, 0),
    nowMs,
  )

  // Check if expired
  if (phase === 'expired') {
    return 'EXPIRED'
  }

  // Check if any rewards are unclaimed
  const hasQuests = questline.quests.length > 0
  const hasUnclaimedQuestRewards = questline.quests.some((q) => q.status === 'unclaimed')
  const allQuestsComplete =
    hasQuests && questline.quests.every((q) => q.status === 'unclaimed' || q.status === 'completed')
  const hasUnclaimedBonusReward =
    allQuestsComplete && questline.quests.every((q) => q.status === 'completed') && !questline.bonusReward.claimed

  if (hasUnclaimedQuestRewards || hasUnclaimedBonusReward) {
    return 'UNCLAIMED'
  }

  // Check if all rewards claimed
  const allQuestsClaimed = hasQuests && questline.quests.every((q) => q.status === 'completed')
  if (allQuestsClaimed && questline.bonusReward.claimed) {
    return 'COMPLETED'
  }

  // Still in progress
  return 'IN_PROGRESS'
}

/**
 * Generate questline notification from active questline
 */
function createQuestlineNotificationFromQuestline(
  questlineId: string,
  questline: ActiveQuestline,
  nowMs: number,
): QuestlineNotification {
  const status = getQuestlineNotificationStatus(questline, nowMs)

  return {
    id: `notif-questline-${questlineId}`,
    type: 'questlines',
    status: getNotificationReadStatus(status),
    createdAt: new Date(questline.startedAt).toISOString(),
    data: {
      questlineCode: questlineId,
      title: questline.config.displayName ?? 'Questline',
      description: questline.config.displayDescription ?? 'Complete quests to earn rewards!',
      displayTagline: questline.config.displayTagline ?? 'QUEST',
      image: '/assets/images/home-features/icon-superstar-quest.webp',
      status,
      expirationTimestamp: new Date(questline.expiresAt).toISOString(),
    },
  }
}

/**
 * Check if a chain offer can be opened (not expired)
 */
export function canOpenChainOffer(offer: ActiveChainOffer, nowMs = Date.now()): boolean {
  return nowMs <= offer.expiresAt && !offer.completed
}

/**
 * Check if a questline can be opened (not fully expired with no claimable rewards)
 */
export function canOpenQuestline(questline: ActiveQuestline, nowMs = Date.now()): boolean {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    coalesce(questline.config.claimWindowMinutes, 0),
    nowMs,
  )

  // If expired, check if there are any unclaimed rewards still claimable
  if (phase === 'expired') {
    return false
  }

  // If in claim phase, user can still open to claim rewards
  if (phase === 'claim') {
    // Check if there are any unclaimed rewards
    const hasQuests = questline.quests.length > 0
    const hasUnclaimedQuestRewards = questline.quests.some((q) => q.status === 'unclaimed')
    const allQuestsClaimed = hasQuests && questline.quests.every((q) => q.status === 'completed')
    const hasUnclaimedBonusReward = allQuestsClaimed && !questline.bonusReward.claimed

    return hasUnclaimedQuestRewards || hasUnclaimedBonusReward
  }

  // Active phase - always openable (even if completed, user might want to see it)
  return true
}

/**
 * Gets inbox notifications from an explicit registry snapshot.
 */
export function getInboxNotificationsFromRegistrySnapshot(
  snapshot: InboxNotificationRegistrySnapshot,
  nowMs = Date.now(),
): InboxNotification[] {
  const notifications: InboxNotification[] = []

  // Generate chain offer notifications
  snapshot.chainOffers.forEach((offer, offerId) => {
    notifications.push(createChainOfferNotificationFromOffer(offerId, offer, nowMs))
  })

  // Generate questline notifications
  snapshot.questlines.forEach((questline, questlineId) => {
    notifications.push(createQuestlineNotificationFromQuestline(questlineId, questline, nowMs))
  })

  return orderInboxNotificationsByCreatedAtDesc(notifications)
}

/**
 * Find chain offer ID from notification
 */
export function getChainOfferIdFromNotification(notification: ChainOfferNotification): string {
  return notification.data.code
}

/**
 * Find questline ID from notification
 */
export function getQuestlineIdFromNotification(notification: QuestlineNotification): string {
  return notification.data.questlineCode
}
