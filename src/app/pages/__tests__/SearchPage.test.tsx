import { fireEvent, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithMotion } from '@/tests/test-utils'
import { resolveSearchThumbnailSrc } from '@/app/utils/searchThumbnail'
import { SearchPage } from '../SearchPage'

vi.mock('@/app/providers')
vi.mock('@/app/brands')

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('SearchPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  it('renders default game sections before searching', () => {
    renderWithMotion(
      <MemoryRouter>
        <SearchPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Recently Played')).toBeInTheDocument()
    expect(screen.getByText('Top Games')).toBeInTheDocument()
  })

  it('filters games and navigates when selecting a result', () => {
    renderWithMotion(
      <MemoryRouter>
        <SearchPage />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByPlaceholderText('Search games...'), { target: { value: 'Aztec' } })
    fireEvent.click(screen.getByText('Aztec Fire'))

    expect(mockNavigate).toHaveBeenCalledWith('/game/oa_aztec_fire?b=playfame')
  })

  it('uses query param as initial search term', () => {
    renderWithMotion(
      <MemoryRouter initialEntries={['/search?q=Aztec']}>
        <SearchPage />
      </MemoryRouter>,
    )

    expect(screen.getByDisplayValue('Aztec')).toBeInTheDocument()
    expect(screen.getByText('Aztec Fire')).toBeInTheDocument()
  })

  it('uses configured thumbnail paths before deriving from the game code', () => {
    expect(
      resolveSearchThumbnailSrc(
        {
          code: 'kg_5006',
          title: '3 Big Barrels Buffalo',
          supplierCode: 'Koala Games',
          thumbnailPath: '/assets/images/ace/game-thumbnails/ace-card-1.png',
        },
        '/assets/images/ace/game-thumbnails',
      ),
    ).toBe('/assets/images/ace/game-thumbnails/ace-card-1.png')
  })
})
