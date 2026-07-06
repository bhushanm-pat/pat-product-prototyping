import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FreeSpinsDialog } from './FreeSpinsDialog'

vi.mock('@/app/providers')

describe('FreeSpinsDialog', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('uses text-led fallback and selection states when game art is absent', () => {
    render(
      <FreeSpinsDialog
        isOpen={true}
        onClose={vi.fn()}
        spinsCount={10}
        games={[{ code: 'game-a', name: 'Game A' }]}
        onPlayGame={vi.fn()}
      />,
    )

    expect(screen.getByText('Game')).toBeInTheDocument()
    expect(screen.getByText('Selected')).toBeInTheDocument()
  })

  it('resets selected game when offered games change while open', () => {
    const onPlayGame = vi.fn()
    const onClose = vi.fn()

    const { rerender } = render(
      <FreeSpinsDialog
        isOpen={true}
        onClose={onClose}
        spinsCount={10}
        games={[
          { code: 'game-a', name: 'Game A', thumbnail: '/a.png' },
          { code: 'game-b', name: 'Game B', thumbnail: '/b.png' },
        ]}
        onPlayGame={onPlayGame}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Game B' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play Free Spins Now' }))

    expect(onPlayGame).toHaveBeenLastCalledWith('game-b')

    rerender(
      <FreeSpinsDialog
        isOpen={true}
        onClose={onClose}
        spinsCount={10}
        games={[{ code: 'game-c', name: 'Game C', thumbnail: '/c.png' }]}
        onPlayGame={onPlayGame}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Play Free Spins Now' }))
    expect(onPlayGame).toHaveBeenLastCalledWith('game-c')
  })

  it('refreshes expiration text while the dialog is open', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(
      <FreeSpinsDialog
        isOpen={true}
        onClose={vi.fn()}
        spinsCount={10}
        games={[{ code: 'game-a', name: 'Game A' }]}
        expiresAt={start + 2 * 60 * 60 * 1000}
        onPlayGame={vi.fn()}
      />,
    )

    expect(screen.getByText('2h 0m')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    expect(screen.getByText('1h 59m')).toBeInTheDocument()
  })
})
