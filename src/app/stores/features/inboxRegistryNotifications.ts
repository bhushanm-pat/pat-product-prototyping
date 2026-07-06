import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import {
  getInboxNotificationsFromRegistrySnapshot,
  type InboxNotificationRegistrySnapshot,
} from '@/app/data/getInboxNotifications'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import type { InboxNotification } from '@/app/types/inbox'

/**
 * Captures the current simulator registries for inbox notification projection.
 *
 * @returns Current chain-offer and questline registry maps.
 */
export function getInboxRegistrySnapshot(): InboxNotificationRegistrySnapshot {
  return {
    chainOffers: new Map(useChainOfferRegistry.getState().items),
    questlines: new Map(useQuestlineRegistry.getState().items),
  }
}

/**
 * Builds inbox notifications from current simulator registry state.
 *
 * @param nowMs - Clock used for expiry/status projection.
 * @returns Registry-derived inbox notifications, newest first.
 */
export function getInboxNotificationsFromRegistries(nowMs = Date.now()): InboxNotification[] {
  return getInboxNotificationsFromRegistrySnapshot(getInboxRegistrySnapshot(), nowMs)
}
