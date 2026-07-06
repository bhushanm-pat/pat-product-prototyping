import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'

import { useAutoTabSync } from '@/demo-ui/hooks/useAutoTabSync'
import { useSelectedOfferStore } from '@/app/stores/offers/useSelectedOffer'
import { useLayoutStore } from '@/stores/layoutStore'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'

function AutoTabSyncHarness() {
  useAutoTabSync()
  return null
}

describe('useAutoTabSync', () => {
  beforeEach(() => {
    useSelectedOfferStore.getState().closeOffer()
    useLayoutStore.setState({
      currentPathname: '/',
      rightPanelTab: 'chainoffer',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      viewportMode: 'device',
    })
  })

  it('resyncs the right panel when selected offer dialog type changes directly', () => {
    render(
      <MemoryRouter initialEntries={['/shop']}>
        <AutoTabSyncHarness />
      </MemoryRouter>,
    )

    act(() => {
      useSelectedOfferStore.getState().selectOffer('chain-1', 'chainOffer', 'chainOffer')
    })

    expect(useLayoutStore.getState().rightPanelTab).toBe('chainoffer')

    act(() => {
      useSelectedOfferStore.getState().selectOffer('quest-1', 'questline', 'questline')
    })

    expect(useLayoutStore.getState().rightPanelTab).toBe('questline')
  })

  it('restores route right-panel affinity when an overriding dialog closes', () => {
    render(
      <MemoryRouter initialEntries={['/albums']}>
        <AutoTabSyncHarness />
      </MemoryRouter>,
    )

    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')

    act(() => {
      useSelectedOfferStore.getState().selectOffer('quest-1', 'questline', 'questline')
    })

    expect(useLayoutStore.getState().rightPanelTab).toBe('questline')

    act(() => {
      useSelectedOfferStore.getState().closeOffer()
    })

    expect(useLayoutStore.getState().rightPanelTab).toBe('collectibles')
  })

  it('restores phone device sizing when navigation leaves desktop preview support', () => {
    useLayoutStore.setState({
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'desktopPreview',
    })

    render(
      <MemoryRouter initialEntries={['/lobby']}>
        <AutoTabSyncHarness />
      </MemoryRouter>,
    )

    expect(useLayoutStore.getState()).toMatchObject({
      currentPathname: '/lobby',
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'device',
    })
  })

  it('restores fixed width sizing when navigation leaves desktop preview support', () => {
    useLayoutStore.setState({
      selectedFixedWidth: 414,
      viewportMode: 'desktopPreview',
    })

    render(
      <MemoryRouter initialEntries={['/lobby']}>
        <AutoTabSyncHarness />
      </MemoryRouter>,
    )

    expect(useLayoutStore.getState()).toMatchObject({
      currentPathname: '/lobby',
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })
  })
})
