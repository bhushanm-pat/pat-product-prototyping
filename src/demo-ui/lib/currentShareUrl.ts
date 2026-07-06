import { useBrandStore } from '@/app/brands'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { useLayoutStore, type LayoutStore } from '@/stores/layoutStore'
import { buildBackofficeShareParams } from '@/demo-ui/lib/backofficeShareParams'
import { buildFrontendShareParams } from '@/demo-ui/lib/frontendShareParams'

import { createDemoShareUrl, replaceDemoShareUrl, type ReplaceDemoShareUrlParams } from './demoShareUrl'

/** Builds a canonical absolute share URL from current demo/backoffice stores without mutating history. */
export function createCurrentDemoShareUrl(): string {
  if (typeof window === 'undefined') return ''

  return createDemoShareUrl(getCurrentDemoShareParams())
}

/** Canonicalizes the browser URL from current demo/backoffice stores and returns it. */
export function syncCurrentDemoShareUrl(): string {
  if (typeof window === 'undefined') return ''

  replaceDemoShareUrl(getCurrentDemoShareParams())

  return window.location.href
}

function getCurrentDemoShareParams(): ReplaceDemoShareUrlParams {
  const layout = useLayoutStore.getState()

  return {
    ...getCurrentBackofficeShareParams(layout),
    ...getCurrentViewportShareParams(layout),
    ...buildFrontendShareParams(layout, { brand: useBrandStore.getState().activeBrandId }),
  }
}

function getCurrentBackofficeShareParams(layout: LayoutStore) {
  if (layout.activeMode !== 'bo') return {}

  const accountState = useBoAccountNavigationStore.getState()

  return buildBackofficeShareParams({
    accountTab: accountState.activeTab,
    activeMode: layout.activeMode,
    activeView: useBoNavigationStore.getState().activeView,
    boCategory: layout.boCategory,
    generalInfoSubTab: accountState.generalInfoSubTab,
    integrationsSubTab: accountState.integrationsSubTab,
    paymentView: useBoPaymentNavigationStore.getState().activeView,
  })
}

function getCurrentViewportShareParams(layout: LayoutStore) {
  if (layout.viewportMode === 'desktopPreview') {
    return { clearViewportParams: true, viewportMode: 'desktop' as const }
  }

  return {
    clearViewportParams: true,
    viewportMode: 'mobile' as const,
    width: layout.viewportMode === 'fixedWidth' ? (layout.selectedFixedWidth ?? undefined) : undefined,
  }
}
