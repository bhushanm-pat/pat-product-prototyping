import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SearchModal } from './SearchModal'

vi.mock('@/app/providers')

const games = [
  { code: 'slot-1', title: 'Slot Pro', supplierCode: 'acme-games' },
  { code: 'slot-2', title: 'Lucky Sevens', supplierCode: 'acme-games' },
  { code: 'poker-1', title: 'Poker Night', supplierCode: 'beta-games' },
  { code: 'roulette-1', title: 'Roulette Royale', supplierCode: 'gamma-games' },
]

function renderModal(overrides: Partial<React.ComponentProps<typeof SearchModal>> = {}) {
  return render(<SearchModal isOpen={true} onClose={vi.fn()} games={games} onGameSelect={vi.fn()} {...overrides} />)
}

describe('SearchModal', () => {
  describe('search filtering', () => {
    it('filters games by title (case insensitive)', () => {
      renderModal()
      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'poker' } })
      expect(screen.getByText(/1 Result/)).toBeInTheDocument()
    })

    it('filters games by supplier code', () => {
      renderModal()
      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'beta' } })
      expect(screen.getByText(/1 Result/)).toBeInTheDocument()
    })

    it('returns multiple results for broader query', () => {
      renderModal()
      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'acme' } })
      expect(screen.getByText(/2 Results/)).toBeInTheDocument()
    })

    it('shows empty state when query matches nothing', () => {
      renderModal()
      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'zzz-no-match' } })
      // No result count shown — empty state displayed instead
      expect(screen.queryByText(/\d+ Results?/)).not.toBeInTheDocument()
      expect(screen.getByText('No Matches')).toBeInTheDocument()
      expect(screen.getByText('No Results')).toBeInTheDocument()
    })

    it('keeps thumbnail-fallback tiles selectable with text labels', () => {
      const onGameSelect = vi.fn()
      const onClose = vi.fn()
      const fallbackGame = { code: 'tile-x', title: 'Tile X', supplierCode: 'studio-x' }
      renderModal({ games: [fallbackGame], recentlyPlayedGames: [fallbackGame], onGameSelect, onClose })

      fireEvent.click(screen.getByRole('button', { name: 'Game' }))

      expect(onGameSelect).toHaveBeenCalledWith(fallbackGame)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('uses text-led clear and play actions', () => {
      renderModal()
      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'poker' } })

      expect(screen.getByTestId('search-modal-clear')).toHaveTextContent('Clear')
      expect(screen.getByText('Play')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('search-modal-clear'))
      expect(screen.getByPlaceholderText('Search games...')).toHaveValue('')
    })
  })

  describe('regex safety', () => {
    it('handles regex-special search input without crashing', () => {
      renderModal({
        games: [{ code: 'slot-1', title: 'Slot [Pro]', supplierCode: 'acme-games' }],
      })
      expect(() => {
        fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: '[' } })
      }).not.toThrow()
      expect(screen.getByText('1 Result')).toBeInTheDocument()
    })
  })

  describe('game selection', () => {
    it('calls onGameSelect and closes modal when a result row is clicked', () => {
      const onGameSelect = vi.fn()
      const onClose = vi.fn()
      // Use a query that does not appear as substring in title to avoid highlight splitting
      renderModal({
        onGameSelect,
        onClose,
        games: [{ code: 'game-x', title: 'Unique Game', supplierCode: 'sup-x' }],
      })

      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'sup-x' } })
      // Supplier match won't highlight title text, so "Unique Game" renders intact
      fireEvent.click(screen.getByText('Unique Game'))

      expect(onGameSelect).toHaveBeenCalledTimes(1)
      expect(onGameSelect.mock.calls[0]![0].code).toBe('game-x')
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('search reset', () => {
    it('clears search query when modal closes and reopens', () => {
      const { rerender } = render(<SearchModal isOpen={true} onClose={vi.fn()} games={games} onGameSelect={vi.fn()} />)

      fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'acme' } })
      // Should show results
      expect(screen.getByText(/2 Results/)).toBeInTheDocument()

      rerender(<SearchModal isOpen={false} onClose={vi.fn()} games={games} onGameSelect={vi.fn()} />)
      rerender(<SearchModal isOpen={true} onClose={vi.fn()} games={games} onGameSelect={vi.fn()} />)

      // Search should be cleared — no results header
      const input = screen.getByPlaceholderText('Search games...')
      expect((input as HTMLInputElement).value).toBe('')
    })
  })

  describe('visibility', () => {
    it('does not render content when isOpen is false', () => {
      renderModal({ isOpen: false })
      expect(screen.queryByPlaceholderText('Search games...')).not.toBeInTheDocument()
    })
  })
})
