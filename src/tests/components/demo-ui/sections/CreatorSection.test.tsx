import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { useCreatorStore } from '@/app/stores/features/useCreatorStore'
import { CreatorSection } from '@/demo-ui/components/sections/CreatorSection'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

function renderCreatorSection() {
  return render(
    <LazyMotion features={domAnimation}>
      <CreatorSection />
    </LazyMotion>,
  )
}

describe('CreatorSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useCreatorStore.setState({
      isCreatorMode: false,
      isStreaming: false,
      streamingMethod: 'webrtc',
      streamStatus: 'offline',
      playTogetherViewers: 0,
      whitelistStatus: 'unknown',
      geoCoveragePercent: 85,
      isAssistantOpen: false,
    })
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('renders without a BrandProvider when the active brand supports creator controls', () => {
    renderCreatorSection()

    expect(screen.getByTestId('creator-section')).toBeInTheDocument()
    expect(screen.getByTestId('creator-section-header')).toHaveTextContent('Creator')
  })

  it('jumps between creator review states without manual toggle setup', () => {
    renderCreatorSection()
    fireEvent.click(screen.getByTestId('creator-section-toggle'))

    expect(screen.getByRole('group', { name: 'Creator review states' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('creator-preset-live-allowed'))

    expect(useCreatorStore.getState()).toMatchObject({
      isCreatorMode: true,
      isStreaming: true,
      streamingMethod: 'webrtc',
      streamStatus: 'live',
      whitelistStatus: 'allowed',
      geoCoveragePercent: 95,
      playTogetherViewers: 240,
    })
    expect(screen.getByTestId('creator-preset-live-allowed')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('group', { name: 'Play Together controls' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('creator-preset-blocked-market'))

    expect(useCreatorStore.getState()).toMatchObject({
      isCreatorMode: true,
      isStreaming: true,
      streamStatus: 'live',
      whitelistStatus: 'blocked',
      geoCoveragePercent: 35,
      playTogetherViewers: 120,
    })
    expect(screen.getByTestId('creator-preset-blocked-market')).toHaveAttribute('aria-pressed', 'true')
  })

  it('stops hidden streaming state when creator mode is switched off', () => {
    renderCreatorSection()
    fireEvent.click(screen.getByTestId('creator-section-toggle'))
    fireEvent.click(screen.getByTestId('creator-preset-live-allowed'))

    expect(useCreatorStore.getState()).toMatchObject({
      isCreatorMode: true,
      isStreaming: true,
      streamStatus: 'live',
      playTogetherViewers: 240,
    })

    fireEvent.click(screen.getByTestId('creator-mode-toggle'))

    expect(useCreatorStore.getState()).toMatchObject({
      isCreatorMode: false,
      isStreaming: false,
      streamStatus: 'offline',
      whitelistStatus: 'unknown',
      geoCoveragePercent: 85,
      playTogetherViewers: 0,
    })
    expect(screen.getByTestId('creator-preset-off')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('group', { name: 'Play Together controls' })).not.toBeInTheDocument()
  })

  it('repairs stale hidden off-state fields on creator brands', async () => {
    useCreatorStore.setState({
      isCreatorMode: false,
      isStreaming: false,
      streamStatus: 'offline',
      whitelistStatus: 'blocked',
      geoCoveragePercent: 35,
      playTogetherViewers: 0,
    })

    renderCreatorSection()
    fireEvent.click(screen.getByTestId('creator-section-toggle'))

    await waitFor(() => {
      expect(useCreatorStore.getState()).toMatchObject({
        isCreatorMode: false,
        isStreaming: false,
        whitelistStatus: 'unknown',
        geoCoveragePercent: 85,
        playTogetherViewers: 0,
      })
    })
    expect(screen.getByTestId('creator-preset-off')).toHaveAttribute('aria-pressed', 'true')
  })

  it('clamps and rejects invalid creator control writes at the store boundary', () => {
    useCreatorStore.setState({
      isCreatorMode: true,
      isStreaming: true,
      streamStatus: 'live',
      streamingMethod: 'webrtc',
      whitelistStatus: 'unknown',
      geoCoveragePercent: 85,
      playTogetherViewers: 0,
    })

    const store = useCreatorStore.getState()

    // Unknown enum writes are rejected; the previous valid value is preserved.
    store.setStreamingMethod('removed-method' as never)
    store.setWhitelistStatus('removed-status' as never)
    // Out-of-range / non-finite numeric writes clamp or are rejected.
    store.setGeoCoveragePercent(Number.NaN)
    store.setPlayTogetherViewers(Infinity)

    expect(useCreatorStore.getState()).toMatchObject({
      streamingMethod: 'webrtc',
      whitelistStatus: 'unknown',
      geoCoveragePercent: 85,
      playTogetherViewers: 0,
    })

    // Valid out-of-range numbers clamp to the visible control range.
    store.setGeoCoveragePercent(250)
    store.setPlayTogetherViewers(5000)
    expect(useCreatorStore.getState()).toMatchObject({
      geoCoveragePercent: 100,
      playTogetherViewers: 1000,
    })

    renderCreatorSection()
    fireEvent.click(screen.getByTestId('creator-section-toggle'))

    expect(screen.getByRole('group', { name: 'Play Together controls' })).toBeInTheDocument()
    expect(screen.getByTestId('whitelist-status-select')).toHaveValue('unknown')
  })

  it('keeps creator availability discoverable for brands where the feature is unavailable', () => {
    useBrandStore.setState({ activeBrandId: 'spindoo' })

    renderCreatorSection()

    expect(screen.getByTestId('creator-section')).toBeInTheDocument()
    expect(screen.queryByTestId('creator-mode-toggle')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('creator-section-toggle'))

    expect(screen.getByTestId('creator-section-unavailable')).toHaveTextContent('Creator unavailable for this brand')
    expect(
      screen.getByText('Switch to a brand with Creator support to review Creator Bar and streaming states.'),
    ).toBeInTheDocument()
  })

  it('clears hidden creator streaming state when the active brand does not support creators', async () => {
    useBrandStore.setState({ activeBrandId: 'spindoo' })
    useCreatorStore.setState({
      isCreatorMode: true,
      isStreaming: true,
      streamStatus: 'live',
      whitelistStatus: 'blocked',
      geoCoveragePercent: 35,
      playTogetherViewers: 120,
    })

    renderCreatorSection()

    await waitFor(() => {
      expect(useCreatorStore.getState()).toMatchObject({
        isCreatorMode: false,
        isStreaming: false,
        streamStatus: 'offline',
        whitelistStatus: 'unknown',
        geoCoveragePercent: 85,
        playTogetherViewers: 0,
      })
    })
    expect(screen.queryByTestId('creator-mode-toggle')).not.toBeInTheDocument()
  })
})
