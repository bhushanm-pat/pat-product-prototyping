/**
 * Inbox Store - manages inbox notifications state
 *
 * Based on native implementation:
 * - native/playfame-app/src/screens/NotificationsScreen/index.tsx
 * - useAggregatedNotifications hook pattern
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { InboxNotification, NotificationStatus } from '@/app/types/inbox'
import { orderInboxNotificationsByCreatedAtDesc } from '@/app/data/getInboxNotifications'
import { getInboxNotificationsFromRegistries } from '@/app/stores/features/inboxRegistryNotifications'

/**
 * Inbox state structure
 */
interface InboxState {
  /** List of inbox notifications */
  notifications: InboxNotification[]
  /** Loading state for async operations */
  isLoading: boolean
  /** Whether inbox dialog is open */
  isOpen: boolean
}

/**
 * Inbox store actions
 */
interface InboxActions {
  /** Set the notifications list */
  setNotifications: (notifications: InboxNotification[]) => void
  /** Add a notification to the list */
  addNotification: (notification: InboxNotification) => void
  /** Remove a notification by ID */
  removeNotification: (id: string) => void
  /** Update notification status (read/unread) */
  updateNotificationStatus: (id: string, status: NotificationStatus) => void
  /** Mark all notifications as read */
  markAllAsRead: () => void
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Open inbox dialog */
  openInbox: () => void
  /** Close inbox dialog */
  closeInbox: () => void
  /** Toggle inbox dialog */
  toggleInbox: () => void
  /** Sync notifications from registries */
  syncFromRegistries: () => void
  /** Restore the store to its initial state (for test cleanup) */
  reset: () => void
}

const initialInboxState: InboxState = {
  notifications: [],
  isLoading: false,
  isOpen: false,
}

/**
 * Inbox Store - manages inbox notifications and dialog state
 *
 * @example
 * ```tsx
 * // Get notifications
 * const notifications = useInboxStore((state) => state.notifications)
 *
 * // Get unread count
 * const { unreadCount } = useInboxSelectors()
 *
 * // Open inbox
 * const { openInbox } = useInboxActions()
 * openInbox()
 *
 * // Sync notifications from registries
 * const { syncFromRegistries } = useInboxActions()
 * syncFromRegistries()
 * ```
 */
export const useInboxStore = create<InboxState & InboxActions>((set) => ({
  // Initial state
  notifications: [],
  isLoading: false,
  isOpen: false,

  // Actions
  setNotifications: (notifications) => {
    set({ notifications })
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
    }))
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }))
  },

  updateNotificationStatus: (id, status) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, status } : n)),
    }))
  },

  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        status: 'read' as const,
      })),
    }))
  },

  setLoading: (isLoading) => {
    set({ isLoading })
  },

  openInbox: () => {
    set({ isOpen: true })
  },

  closeInbox: () => {
    set({ isOpen: false })
  },

  toggleInbox: () => {
    set((state) => ({ isOpen: !state.isOpen }))
  },

  syncFromRegistries: () => {
    // Get notifications from registries (chain offers, questlines)
    const registryNotifications = getInboxNotificationsFromRegistries()

    const currentNotifications = useInboxStore.getState().notifications
    const currentNotificationById = new Map(currentNotifications.map((n) => [n.id, n]))

    // Preserve manually-read state for notifications that still exist in registries.
    // Without this, reopening inbox can revert active items back to unread.
    const mergedRegistryNotifications = registryNotifications.map((notification) => {
      const existing = currentNotificationById.get(notification.id)
      if (existing?.status === 'read') {
        return {
          ...notification,
          status: 'read' as const,
        }
      }
      return notification
    })

    // Preserve event-based notifications (lottery, style series, streak shield, coin drop) - not registry-based
    const eventNotifications = currentNotifications.filter(
      (n) => n.type === 'lottery' || n.type === 'style_series' || n.type === 'streak_shield' || n.type === 'coins_drop',
    )

    const mergedNotifications = orderInboxNotificationsByCreatedAtDesc([
      ...mergedRegistryNotifications,
      ...eventNotifications,
    ])

    set({ notifications: mergedNotifications })
  },

  reset: () => {
    set({ ...initialInboxState, notifications: [...initialInboxState.notifications] })
  },
}))

// ============================================
// Pre-composed selectors with useShallow
// ============================================

/**
 * Hook to get inbox state
 *
 * Note: Derived values (unreadCount, hasUnread) should be computed
 * in your component using useMemo to avoid infinite render loops.
 *
 * @example
 * ```tsx
 * const { notifications, isLoading, isOpen } = useInboxSelectors()
 * const unreadCount = useMemo(
 *   () => notifications.filter(n => n.status === 'unread').length,
 *   [notifications]
 * )
 * ```
 */
export const useInboxSelectors = () =>
  useInboxStore(
    useShallow((state) => ({
      notifications: state.notifications,
      isLoading: state.isLoading,
      isOpen: state.isOpen,
    })),
  )

/**
 * Hook to get inbox actions with shallow comparison
 */
export const useInboxActions = () =>
  useInboxStore(
    useShallow((state) => ({
      setNotifications: state.setNotifications,
      addNotification: state.addNotification,
      removeNotification: state.removeNotification,
      updateNotificationStatus: state.updateNotificationStatus,
      markAllAsRead: state.markAllAsRead,
      setLoading: state.setLoading,
      openInbox: state.openInbox,
      closeInbox: state.closeInbox,
      toggleInbox: state.toggleInbox,
      syncFromRegistries: state.syncFromRegistries,
      reset: state.reset,
    })),
  )

function selectUnreadCount(state: InboxState): number {
  let count = 0
  for (const notification of state.notifications) {
    if (notification.status === 'unread') count += 1
  }
  return count
}

/**
 * Hook to get just the unread count.
 *
 * Optimized for components that only need the count (e.g., badge).
 */
export const useUnreadCount = () => useInboxStore(selectUnreadCount)

/**
 * Hook to check if inbox is open
 */
export const useInboxOpen = () => useInboxStore((state) => state.isOpen)

/**
 * Utility function to sync inbox notifications from registries.
 * This is a pure function that directly accesses store state via .getState(),
 * making it safe to call from any context (not just within React components).
 */
export function syncInboxNotifications(): void {
  const inboxStore = useInboxStore.getState()
  inboxStore.syncFromRegistries()
}
