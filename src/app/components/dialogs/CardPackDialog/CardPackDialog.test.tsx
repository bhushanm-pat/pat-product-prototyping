import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CardPackDialog } from './CardPackDialog'
import { playAppSound } from '@/app/audio/appAudioManager'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'

vi.mock('@/app/providers')
vi.mock('@/app/audio/appAudioManager', () => ({
  playAppSound: vi.fn(),
}))

function seedPack(isPlaying = false) {
  useCardPackStore.setState({
    activePack: { id: 'pack-test', packType: 'basic', cardCount: 2 },
    phase: isPlaying ? 'opening' : 'ready',
    queue: [],
    showToast: false,
  })
}

describe('CardPackDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      showToast: false,
    })
  })

  it('renders an accessible close control on the ready screen', () => {
    seedPack()
    render(<CardPackDialog />)

    const close = screen.getByTestId('card-pack-dialog-close')
    expect(close).toHaveAccessibleName('Close')

    fireEvent.click(close)
    expect(useCardPackStore.getState().phase).toBe('closed')
  })

  it('renders an accessible close control during the opening stage', () => {
    seedPack(true)
    render(<CardPackDialog />)

    expect(screen.getByTestId('card-pack-dialog-close-pack')).toHaveAccessibleName('Close')
  })

  it('plays the shared pack-open sound when opening starts', () => {
    seedPack()
    render(<CardPackDialog />)

    fireEvent.click(screen.getByTestId('card-pack-dialog-open'))

    expect(playAppSound).toHaveBeenCalledWith('card.pack.open')
    expect(useCardPackStore.getState().phase).toBe('opening')
  })
})
