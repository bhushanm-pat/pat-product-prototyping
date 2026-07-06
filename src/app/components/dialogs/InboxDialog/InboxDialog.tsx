/**
 * InboxDialog - Notifications list dialog/page
 *
 * Based on native app implementation:
 * - native/playfame-app/src/screens/NotificationsScreen/index.tsx
 * - native/playfame-app/src/screens/NotificationsScreen/NotificationsEmptyList/index.tsx
 * - native/playfame-app/src/screens/NotificationsScreen/styles.ts
 *
 * And frontend implementation:
 * - frontend/b2-playfame-ui/src/features/inbox-notifications/ui/InboxNotificationsPresenter/InboxNotificationsPresenter.module.scss
 *
 * Visual specification:
 * - Header: "Notifications" title with close button
 * - List: paddingHorizontal: 12px
 * - Empty state: centered icon with text and button
 */

import { useEffect, useMemo } from 'react'
import { AnimatePresence } from 'motion/react'
import { useNavigate } from 'react-router-dom'

import { Modal } from '@/app/components/ui/Modal/Modal'
import { Button } from '@/app/components/ui/Button/Button'
import { InboxNotificationItem } from './InboxNotificationItem'
import { useInboxStore, useInboxSelectors, useInboxActions } from '@/app/stores/features/useInboxStore'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useCoinDropStore } from '@/app/stores/features/prototypes/useCoinDropStore'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { getQuestlineConfigDialogType } from '@/app/questline-simulator/utils/getQuestlineDialogType'
import {
  canOpenChainOffer,
  canOpenQuestline,
  getChainOfferIdFromNotification,
  getQuestlineIdFromNotification,
} from '@/app/data/getInboxNotifications'
import type { InboxNotification } from '@/app/types/inbox'
import { useLotteryDialogState } from '@/app/stores/features/useLotteryStore'

/**
 * Empty state component when no notifications exist
 * Based on: native/playfame-app/src/screens/NotificationsScreen/NotificationsEmptyList/index.tsx
 */
function EmptyState({ onGoToShop }: { onGoToShop: () => void }) {
  return (
    <div className='inbox-empty'>
      <div className='inbox-empty__signal' aria-hidden='true'>
        <span className='inbox-empty__signal-kicker'>Inbox</span>
        <span className='inbox-empty__signal-main'>Clear</span>
      </div>
      <p className='inbox-empty__text'>You currently have no notifications</p>
      <Button
        data-testid='inbox-dialog-go-to-shop'
        variant='outline'
        onClick={onGoToShop}
        className='inbox-empty__button'
      >
        Check Out Your Special Offers
      </Button>
    </div>
  )
}

/**
 * InboxDialog Component
 */
export function InboxDialog() {
  const navigate = useNavigate()

  const { notifications, isLoading } = useInboxSelectors()

  // Compute derived values to avoid infinite loops from array operations in selectors
  const isEmpty = useMemo(() => notifications.length === 0, [notifications])
  const { updateNotificationStatus, removeNotification, closeInbox, syncFromRegistries } = useInboxActions()

  const isOpen = useInboxStore((state) => state.isOpen)
  const { selectOffer } = useSelectedOfferActions()
  const { open: openLotteryDialog } = useLotteryDialogState()

  // Note: We don't subscribe to chainOffers/questlines here to avoid unnecessary re-renders.
  // Instead, we access them via .getState() in the click handler when needed.

  // Load notifications on mount and when inbox is opened
  useEffect(() => {
    if (isOpen) {
      syncFromRegistries()
    }
  }, [isOpen, syncFromRegistries])

  const handleClose = () => {
    closeInbox()
  }

  const handleGoToShop = () => {
    closeInbox()
    void navigate('/shop')
  }

  const handleNotificationClick = (notification: InboxNotification) => {
    // Mark as read
    if (notification.status === 'unread') {
      updateNotificationStatus(notification.id, 'read')
    }

    // Access registries via .getState() to avoid subscription re-renders
    const chainOffers = useChainOfferRegistry.getState().items
    const questlines = useQuestlineRegistry.getState().items

    // Open appropriate dialog based on notification type
    if (notification.type === 'offer_chain_instances') {
      const chainOfferNotification = notification
      const offerId = getChainOfferIdFromNotification(chainOfferNotification)
      const offer = chainOffers.get(offerId)

      if (offer && canOpenChainOffer(offer)) {
        closeInbox()
        selectOffer(offerId, 'chainOffer', 'chainOffer')
      }
      // If expired or completed, don't open - notification stays visible
    } else if (notification.type === 'questlines') {
      const questlineNotification = notification
      const questlineId = getQuestlineIdFromNotification(questlineNotification)
      const questline = questlines.get(questlineId)

      if (questline && canOpenQuestline(questline)) {
        const dialogType = getQuestlineConfigDialogType(questline.config)
        closeInbox()
        selectOffer(questlineId, 'questline', dialogType)
      }
      // If fully expired without claimable rewards, don't open
    } else if (notification.type === 'style_series') {
      // Results/final open the ceremony directly; invites open the week view
      closeInbox()
      const series = useStyleSeriesStore.getState()
      if (notification.data.kind === 'invite') {
        series.openDialog('week')
      } else {
        series.openCeremony()
      }
    } else if (notification.type === 'streak_shield') {
      // Forge/save events deep-link to the daily bonus dialog
      closeInbox()
      useUIStore.getState().openDialog('dailyBonus')
    } else if (notification.type === 'coins_drop') {
      // Unclaimed drops open the claim dialog; claimed ones stay inert
      if (!notification.data.claimed) {
        closeInbox()
        useCoinDropStore.getState().openDialog(notification.data.code)
      }
    } else {
      // Open lottery dialog
      closeInbox()
      openLotteryDialog()
    }
  }

  const handleDeleteNotification = (id: string) => {
    removeNotification(id)
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <Modal.Content className='inbox-dialog'>
        <Modal.Header>
          <h2 className='inbox-dialog__title'>Notifications</h2>
        </Modal.Header>
        <div className='inbox-dialog__content'>
          {isLoading ? (
            <div className='inbox-dialog__loading'>
              <div className='inbox-dialog__spinner' />
            </div>
          ) : isEmpty ? (
            <EmptyState onGoToShop={handleGoToShop} />
          ) : (
            <div className='inbox-dialog__list'>
              <AnimatePresence mode='popLayout'>
                {notifications.map((notification) => (
                  <InboxNotificationItem
                    data-testid='inbox-dialog-notification-click'
                    key={notification.id}
                    notification={notification}
                    onClick={handleNotificationClick}
                    onDelete={handleDeleteNotification}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}

export default InboxDialog
