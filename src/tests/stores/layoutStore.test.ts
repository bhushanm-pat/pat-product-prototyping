/**
 * Layout Store Tests
 *
 * Tests meaningful behavior: toggle round-trips, hook reactivity,
 * selector isolation (re-renders only for relevant changes).
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useLayoutStore } from '@/stores/layoutStore'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'

describe('useLayoutStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useLayoutStore.setState({
      showLeftPanel: true,
      showRightPanel: true,
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      theme: 'dark',
      accent: 'cyan',
      viewportMode: 'device',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      currentPathname: '/',
      activeMode: 'fe',
      boCategory: 'account',
    })
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('panel toggles', () => {
    it('defaults to the feature review workflow', () => {
      expect(useLayoutStore.getInitialState().leftPanelTab).toBe('features')
      expect(useLayoutStore.getInitialState().rightPanelTab).toBe('chainoffer')
    })

    it('toggleLeftPanel flips value on each call', () => {
      const { toggleLeftPanel } = useLayoutStore.getState()

      toggleLeftPanel()
      expect(useLayoutStore.getState().showLeftPanel).toBe(false)
      toggleLeftPanel()
      expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    })

    it('setLeftPanel overrides toggle state', () => {
      useLayoutStore.getState().toggleLeftPanel() // false
      useLayoutStore.getState().setLeftPanel(true) // override back to true
      expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    })
  })

  describe('device selection', () => {
    it('setSelectedDevice updates and persists across sequential calls', () => {
      const { setSelectedDevice } = useLayoutStore.getState()

      setSelectedDevice('iphone-16-pro-max')
      expect(useLayoutStore.getState().selectedDeviceId).toBe('iphone-16-pro-max')

      setSelectedDevice('pixel-9')
      expect(useLayoutStore.getState().selectedDeviceId).toBe('pixel-9')
    })

    it('stores the selected phone preset in localStorage', () => {
      const { setSelectedDevice } = useLayoutStore.getState()

      act(() => {
        setSelectedDevice('iphone-se')
      })

      const persisted = JSON.parse(localStorage.getItem('demo-ui-layout') ?? '{}') as {
        state?: { selectedDeviceId?: string; viewportMode?: string; selectedFixedWidth?: number | null }
      }

      expect(persisted.state).toMatchObject({
        selectedDeviceId: 'iphone-se',
        viewportMode: 'device',
        selectedFixedWidth: null,
      })
    })
  })

  describe('persistence recovery', () => {
    it('sanitizes stale persisted layout state without replacing actions', async () => {
      localStorage.setItem(
        'demo-ui-layout',
        JSON.stringify({
          state: {
            accent: 'ultraviolet',
            activeMode: 'legacy-mode',
            boCategory: 'removed-category',
            leftPanelTab: 'legacy-left-tab',
            rightPanelTab: 'legacy-right-tab',
            selectedDeviceId: 'missing-device',
            selectedFixedWidth: 'wide',
            setTheme: 'broken-action',
            showLeftPanel: 'yes',
            showRightPanel: null,
            theme: 'sepia',
            viewportMode: 'tablet',
          },
          version: 0,
        }),
      )

      await act(async () => {
        await useLayoutStore.persist.rehydrate()
      })

      const state = useLayoutStore.getState()

      expect(state).toMatchObject({
        accent: 'cyan',
        activeMode: 'fe',
        boCategory: 'account',
        leftPanelTab: 'features',
        rightPanelTab: 'chainoffer',
        selectedDeviceId: DEFAULT_DEVICE_ID,
        selectedFixedWidth: null,
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'dark',
        viewportMode: 'device',
      })

      act(() => {
        state.setTheme('light')
        state.setAccent('magenta')
        state.setActiveMode('bo')
      })

      expect(useLayoutStore.getState()).toMatchObject({
        accent: 'magenta',
        activeMode: 'bo',
        theme: 'light',
      })
    })

    it('repairs fixed-width mode when the stored width is invalid', async () => {
      localStorage.setItem(
        'demo-ui-layout',
        JSON.stringify({
          state: {
            selectedFixedWidth: Number.NaN,
            viewportMode: 'fixedWidth',
          },
          version: 0,
        }),
      )

      await act(async () => {
        await useLayoutStore.persist.rehydrate()
      })

      expect(useLayoutStore.getState()).toMatchObject({
        selectedFixedWidth: 375,
        viewportMode: 'fixedWidth',
      })
    })

    it('drops stale fixed width when persisted mode is a phone device', async () => {
      localStorage.setItem(
        'demo-ui-layout',
        JSON.stringify({
          state: {
            selectedDeviceId: 'iphone-se',
            selectedFixedWidth: 414,
            viewportMode: 'device',
          },
          version: 0,
        }),
      )

      await act(async () => {
        await useLayoutStore.persist.rehydrate()
      })

      expect(useLayoutStore.getState()).toMatchObject({
        selectedDeviceId: 'iphone-se',
        selectedFixedWidth: null,
        viewportMode: 'device',
      })
    })
  })

  describe('selector isolation', () => {
    it('selectedDeviceId selector does not re-render when theme changes', () => {
      const renderCount = { value: 0 }

      renderHook(() => {
        renderCount.value++
        return useLayoutStore((s) => s.selectedDeviceId)
      })

      const initial = renderCount.value

      act(() => {
        useLayoutStore.getState().setSelectedDevice('pixel-9')
      })
      expect(renderCount.value).toBe(initial + 1)

      act(() => {
        useLayoutStore.getState().setTheme('light')
      })
      // Theme change should NOT trigger a re-render for deviceId selector
      expect(renderCount.value).toBe(initial + 1)
    })
  })
})
