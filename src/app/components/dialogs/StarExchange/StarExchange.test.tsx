import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AlbumPromoConfig } from '@/shared/gamification/albumPromos'

import { StarExchange } from '@/app/components/dialogs/StarExchange/StarExchange'

const mocks = vi.hoisted(() => ({
  activeAlbum: null as { id: string; status: string } | null,
  nowMs: Date.UTC(2026, 0, 1, 12, 0, 0),
  promos: [] as AlbumPromoConfig[],
  recycleCards: vi.fn(),
  starBalance: 100,
  purchaseWithStars: vi.fn(() => false),
  enterMode: vi.fn(),
  selectAllInAlbum: vi.fn(),
  exitMode: vi.fn(),
}))

vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  m: {
    div: 'div',
    img: 'img',
    span: 'span',
  },
}))

vi.mock('@/app/components/ui', () => {
  const Modal = Object.assign(
    ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: ReactNode }) =>
      isOpen ? (
        <div>
          <button type='button' data-testid='modal-close' onClick={onClose}>
            Close
          </button>
          {children}
        </div>
      ) : null,
    {
      Content: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    },
  )

  return {
    Button: ({ children, onClick, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button type='button' onClick={onClick} disabled={disabled} {...props}>
        {children}
      </button>
    ),
    Modal,
  }
})

vi.mock('@/app/stores/albums/useAlbumStore', () => ({
  useAlbumActions: () => ({ recycleCards: mocks.recycleCards }),
  useStarBalance: () => mocks.starBalance,
  useActiveAlbum: () => mocks.activeAlbum,
  useWildCardData: () => ({ held: 0, usedThisSeason: 0 }),
  useAlbumProgress: () => ({ totalOwned: 0, totalCards: 0, sets: [] }),
}))

vi.mock('@/app/hooks/useCurrentTime', () => ({
  useCurrentTime: () => ({ nowMs: mocks.nowMs }),
}))

vi.mock('@/app/stores/features/prototypes/usePromoScheduleStore', () => ({
  albumCodeFromAlbumId: (albumId: string) => (albumId.startsWith('album-') ? albumId.slice('album-'.length) : albumId),
  usePromoSchedule: () => mocks.promos,
}))

vi.mock('@/app/stores/cards/useCardPackStore', () => ({
  PACK_DEFINITIONS: {
    basic: { image: '/pack.webp', displayName: 'Basic Pack', cardCount: 3 },
  },
  STAR_PACK_PRICES: { basic: 10 },
  getStarPurchasablePackTypes: () => ['basic'],
  useCardPackActions: () => ({ purchaseWithStars: mocks.purchaseWithStars }),
}))

vi.mock('@/app/stores/cards/useCardSelectionStore', () => ({
  STAR_VALUES: { 1: 1, 2: 3, 3: 8, 4: 20, 5: 50 },
  useAlbumRecyclableSummary: () => ({
    totalCards: 2,
    totalStars: 10,
    sets: [{ setId: 'set-1', setName: 'Set 1', count: 2, stars: 10 }],
  }),
  useCardSelectionStore: {
    getState: () => ({
      enterMode: mocks.enterMode,
      exitMode: mocks.exitMode,
      selectAllInAlbum: mocks.selectAllInAlbum,
      selections: new Map([['card-1', { count: 1, rarity: 1 }]]),
    }),
  },
}))

describe('StarExchange', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.activeAlbum = null
    mocks.nowMs = Date.UTC(2026, 0, 1, 12, 0, 0)
    mocks.promos = []
    mocks.starBalance = 100
    mocks.purchaseWithStars.mockReturnValue(false)
    Object.values(mocks).forEach((mock) => {
      if (vi.isMockFunction(mock)) {
        mock.mockClear()
      }
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('clears recycle timers and animation state when closed mid-recycle', () => {
    const onClose = vi.fn()
    const { rerender } = render(<StarExchange isOpen onClose={onClose} />)

    fireEvent.click(screen.getByTestId('star-exchange-recycle-all'))
    expect(screen.getByTestId('star-exchange-recycle-all')).toHaveTextContent('Recycling...')

    rerender(<StarExchange isOpen={false} onClose={onClose} />)
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(mocks.recycleCards).not.toHaveBeenCalled()

    rerender(<StarExchange isOpen onClose={onClose} />)

    expect(screen.getByTestId('star-exchange-recycle-all')).toHaveTextContent('Recycle All')
    expect(screen.getByTestId('star-exchange-recycle-all')).not.toHaveTextContent('All Recycled')
  })

  it('toggles the info panel with live promo-adjusted star rates and explanatory copy', () => {
    mocks.activeAlbum = { id: 'album-test-album', status: 'active' }
    mocks.promos = [
      {
        code: 'stars-live',
        type: 'double-stars',
        name: 'Double Stars',
        albumCode: 'test-album',
        param: 2,
        startsAt: '2026-01-01T11:00:00.000Z',
        endsAt: '2026-01-01T14:00:00.000Z',
        draft: false,
        owner: 'liveops',
        modified_at: '2026-01-01T10:00:00.000Z',
      },
    ]

    render(<StarExchange isOpen onClose={vi.fn()} />)

    expect(screen.queryByText('How Stars Work')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('How Stars work'))

    expect(screen.getByText('How Stars Work')).toBeInTheDocument()
    expect(screen.getByText('Earning Stars')).toBeInTheDocument()
    expect(screen.getByText(/Recycle duplicate cards to earn Stars/)).toBeInTheDocument()
    expect(screen.getByText('Spending Stars')).toBeInTheDocument()
    expect(screen.getByText(/Exchange Stars for card packs above/)).toBeInTheDocument()
    expect(screen.getByTestId('star-exchange-event-chip')).toHaveTextContent('Double Stars · ends in 2h 0m')

    expect(screen.getByText('★ Common')).toBeInTheDocument()
    expect(screen.getByText('★★ Uncommon')).toBeInTheDocument()
    expect(screen.getByText('★★★ Rare')).toBeInTheDocument()
    expect(screen.getByText('★★★★ Epic')).toBeInTheDocument()
    expect(screen.getByText('★★★★★ Legendary')).toBeInTheDocument()
    expect(screen.getByText('2', { selector: '.pf-star-exchange__info-value' })).toBeInTheDocument()
    expect(screen.getByText('6', { selector: '.pf-star-exchange__info-value' })).toBeInTheDocument()
    expect(screen.getByText('16', { selector: '.pf-star-exchange__info-value' })).toBeInTheDocument()
    expect(screen.getByText('40', { selector: '.pf-star-exchange__info-value' })).toBeInTheDocument()
    expect(screen.getByText('100', { selector: '.pf-star-exchange__info-value' })).toBeInTheDocument()
  })

  it('closes the modal after a successful star pack purchase', () => {
    const onClose = vi.fn()
    mocks.purchaseWithStars.mockReturnValueOnce(true)

    render(<StarExchange isOpen onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Get Pack' }))

    expect(mocks.purchaseWithStars).toHaveBeenCalledWith('basic')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
