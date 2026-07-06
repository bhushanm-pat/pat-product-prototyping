import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'
import { defaultAnimationParameters } from '@/app/types/animationParameters'
import { DEFAULT_DIALOGS_SNAPSHOT } from '@/demo-ui/stores/scenarios/scenarioValidation'
import { restoreSnapshot } from '@/demo-ui/stores/scenarios/scenarioSnapshots'
import type { StoreSnapshot } from '@/demo-ui/types/scenario'
import { useLayoutStore } from '@/stores/layoutStore'

describe('scenario snapshot compact panel restore', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        addEventListener: vi.fn(),
        addListener: vi.fn(),
        dispatchEvent: vi.fn(),
        matches: query === '(max-width: 920px)',
        media: query,
        removeEventListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    )
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'questline',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    })
    window.history.replaceState(null, '', '/?m=fe&lp=0&rp=0')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps restored frontend setup panels mutually exclusive on compact viewports', () => {
    restoreSnapshot(createCompactConflictSnapshot())

    expect(useLayoutStore.getState()).toMatchObject({
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: true,
    })
    const params = new URLSearchParams(window.location.search)
    expect(params.get('lp')).toBe('0')
    expect(params.get('rp')).toBe('chainoffer')
  })
})

function createCompactConflictSnapshot(): StoreSnapshot {
  return {
    schemaVersion: 1,
    wallet: { gc: 10_000, sc: 100 },
    ui: {
      dialogs: { ...DEFAULT_DIALOGS_SNAPSHOT },
      sidebar: { isOpen: false },
      animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
    },
    questline: {
      buttonState: 'default',
      headerState: 'active',
      isAnimating: false,
      questStates: {},
      rewardsState: 'active',
    },
    animationParameters: structuredClone(defaultAnimationParameters),
    harness: {
      brand: 'playfame',
      layout: {
        accent: 'magenta',
        activeMode: 'fe',
        boCategory: 'account',
        leftPanelTab: 'view',
        rightPanelTab: 'chainoffer',
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'light',
      },
      backoffice: {
        accountTab: 'GeneralInfo',
        activeView: 'ChainOffersTemplatesView',
        generalInfoSubTab: 'Overview',
        integrationsSubTab: 'TrustPilot',
        paymentView: 'OfferTemplateView',
      },
      viewport: {
        mode: 'fixedWidth',
        selectedDeviceId: DEFAULT_DEVICE_ID,
        selectedFixedWidth: 414,
      },
    },
  }
}
