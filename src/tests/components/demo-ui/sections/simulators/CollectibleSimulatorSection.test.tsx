import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PACK_DEFINITIONS, useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { CollectibleSimulatorSection } from '@/demo-ui/components/sections/collectible-simulator/CollectibleSimulatorSection'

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

describe('CollectibleSimulatorSection', () => {
  beforeEach(() => {
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      showToast: false,
    })
  })

  it('shows queued pack counts and opens the next pack directly', () => {
    render(<CollectibleSimulatorSection />)

    expect(screen.getByTestId('collectible-simulator-section')).toBeInTheDocument()
    expect(screen.getByTestId('collectible-open-next-pack')).toBeDisabled()
    expect(screen.getByTestId('collectible-pack-image-basic')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('collectible-pack-image-basic')).toHaveAttribute('alt', '')
    expect(screen.getByRole('group', { name: 'Collectible pack quick actions' })).toBeInTheDocument()
    expect(screen.getByTestId('collectible-add-pack-basic')).toHaveAccessibleName(
      `Queue one ${PACK_DEFINITIONS.basic.displayName}`,
    )

    fireEvent.click(screen.getByTestId('collectible-add-pack-basic'))

    expect(screen.getByRole('status', { name: 'Collectible pack status' })).toHaveTextContent(/Queued Packs\s*1/)
    expect(useCardPackStore.getState().queue).toHaveLength(1)
    expect(screen.getByTestId('collectible-pack-count-basic')).toHaveTextContent('1')
    expect(screen.getByTestId('collectible-open-next-pack')).not.toBeDisabled()

    fireEvent.click(screen.getByTestId('collectible-open-next-pack'))

    expect(useCardPackStore.getState().queue).toHaveLength(0)
    expect(useCardPackStore.getState().activePack?.packType).toBe('basic')
    expect(screen.getByText(PACK_DEFINITIONS.basic.displayName)).toBeInTheDocument()
    expect(screen.getByTestId('collectible-pack-count-basic')).toHaveTextContent('0')
  })

  it('opens a specific pack from its row without pre-queueing it', () => {
    render(<CollectibleSimulatorSection />)

    fireEvent.click(screen.getByTestId('collectible-open-pack-gold'))

    expect(useCardPackStore.getState().queue).toHaveLength(0)
    expect(useCardPackStore.getState().phase).toBe('ready')
    expect(useCardPackStore.getState().activePack?.packType).toBe('gold')
    expect(screen.getByTestId('collectible-open-pack-basic')).toHaveAccessibleName(
      `Queue ${PACK_DEFINITIONS.basic.displayName}`,
    )
  })

  it('disables open-next while a pack dialog is already active', () => {
    render(<CollectibleSimulatorSection />)

    fireEvent.click(screen.getByTestId('collectible-open-pack-gold'))
    fireEvent.click(screen.getByTestId('collectible-add-pack-basic'))

    expect(useCardPackStore.getState().queue).toHaveLength(1)
    expect(screen.getByTestId('collectible-open-next-pack')).toBeDisabled()
    expect(screen.getByRole('status', { name: 'Collectible pack status' })).toHaveTextContent(
      PACK_DEFINITIONS.gold.displayName,
    )
  })

  it('keeps status readable when active pack type is stale', () => {
    useCardPackStore.setState({
      activePack: { id: 'pack-stale', packType: 'removed-pack' as never, cardCount: 3 },
      phase: 'ready',
    })

    render(<CollectibleSimulatorSection />)

    expect(screen.getByRole('status', { name: 'Collectible pack status' })).toHaveTextContent('Unknown pack')
  })
})
