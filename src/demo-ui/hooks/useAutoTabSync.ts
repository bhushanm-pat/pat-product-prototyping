/**
 * useAutoTabSync
 *
 * Watches the current route and open dialogs, then switches the right-panel
 * tab to match. Runs as an effect — no render output.
 *
 * Mapping:
 *   route metadata affinity                 → configured panel
 *   chainOffer / figmaChainOffer dialog     → chainoffer
 *   questline / simpleQuest / figmaQuest / sequentialSlimQuest → questline
 *   random reward (wheel/placement/list)    → randomreward
 *   lottery dialog                          → lottery
 */

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useLayoutStore, type RightPanelTab } from '@/stores/layoutStore'
import { DESKTOP_PREVIEW_ROUTES, getRouteRightPanelAffinity } from '@/app/config/routes'
import { useSelectedOfferStore } from '@/app/stores/offers/useSelectedOffer'
import { useRandomRewardStore } from '@/app/stores/features/useRandomRewardStore'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'

type DialogType = 'simpleQuest' | 'questline' | 'figmaQuest' | 'sequentialSlimQuest' | 'chainOffer' | 'figmaChainOffer'

const DIALOG_TO_TAB: Record<DialogType, RightPanelTab> = {
  chainOffer: 'chainoffer',
  figmaChainOffer: 'chainoffer',
  questline: 'questline',
  simpleQuest: 'questline',
  figmaQuest: 'questline',
  sequentialSlimQuest: 'questline',
}

/**
 * Provides the use Auto Tab Sync store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useAutoTabSync() {
  const { pathname } = useLocation()

  // Sync current pathname to layout store so demo-ui components outside
  // the router context (e.g. ViewTab) can react to route changes.
  // Auto-revert to mobile when navigating away from a desktop-capable page.
  useEffect(() => {
    const store = useLayoutStore.getState()
    store.setCurrentPathname(pathname)

    if (store.viewportMode === 'desktopPreview' && !DESKTOP_PREVIEW_ROUTES.has(pathname)) {
      restoreMobileViewport()
    }
  }, [pathname])

  useEffect(() => {
    syncRightPanelForCurrentState(pathname)
  }, [pathname])

  // Subscribe to dialog state changes (not just route changes)
  useEffect(() => {
    const set = (tab: RightPanelTab) => {
      useLayoutStore.getState().setRightPanelTab(tab)
    }

    const unsubs = [
      // Selected offer dialog open/close
      useSelectedOfferStore.subscribe((state, prev) => {
        const changedSelection = state.selectedOfferId !== prev.selectedOfferId || state.dialogType !== prev.dialogType
        if (state.selectedOfferId && state.dialogType && changedSelection) {
          set(DIALOG_TO_TAB[state.dialogType])
          return
        }
        if (!state.selectedOfferId && prev.selectedOfferId) {
          syncRightPanelForCurrentState(pathname)
        }
      }),

      // Random reward open
      useRandomRewardStore.subscribe((state, prev) => {
        const wasOpen = !!prev.wheelRewardId || !!prev.placementRewardId || prev.isListDialogOpen
        const isOpen = !!state.wheelRewardId || !!state.placementRewardId || state.isListDialogOpen
        if (isOpen && !wasOpen) set('randomreward')
        else if (!isOpen && wasOpen) syncRightPanelForCurrentState(pathname)
      }),

      // Lottery dialog open
      useLotteryStore.subscribe((state, prev) => {
        if (state.isDialogOpen && !prev.isDialogOpen) set('lottery')
        else if (!state.isDialogOpen && prev.isDialogOpen) syncRightPanelForCurrentState(pathname)
      }),

      // Card pack dialog open
      useCardPackStore.subscribe((state, prev) => {
        const isOpen = state.phase !== 'closed'
        const wasOpen = prev.phase !== 'closed'
        if (isOpen && !wasOpen) set('collectibles')
        else if (!isOpen && wasOpen) syncRightPanelForCurrentState(pathname)
      }),
    ]

    return () => {
      unsubs.forEach((fn) => {
        fn()
      })
    }
  }, [pathname])
}

function restoreMobileViewport(): void {
  const store = useLayoutStore.getState()

  if (store.selectedFixedWidth !== null) {
    store.setFixedWidth(store.selectedFixedWidth)
  } else {
    store.setSelectedDevice(store.selectedDeviceId)
  }
}

function syncRightPanelForCurrentState(pathname: string): void {
  const set = (tab: RightPanelTab) => {
    useLayoutStore.getState().setRightPanelTab(tab)
  }

  const selectedOffer = useSelectedOfferStore.getState()
  if (selectedOffer.selectedOfferId && selectedOffer.dialogType) {
    set(DIALOG_TO_TAB[selectedOffer.dialogType])
    return
  }

  const rr = useRandomRewardStore.getState()
  if (rr.wheelRewardId || rr.placementRewardId || rr.isListDialogOpen) {
    set('randomreward')
    return
  }

  const lottery = useLotteryStore.getState()
  if (lottery.isDialogOpen) {
    set('lottery')
    return
  }

  const cardPack = useCardPackStore.getState()
  if (cardPack.phase !== 'closed') {
    set('collectibles')
    return
  }

  const routePanelAffinity = getRouteRightPanelAffinity(pathname)
  if (routePanelAffinity) {
    set(routePanelAffinity)
  }
}
