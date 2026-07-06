import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { useBrand, useBrandId, useBrandSlot } from '@/app/brands'
import { SearchRescue } from '@/app/components/search-rescue'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { Input } from '@/app/components/ui/Input'
import { getLobbyGames, type LobbyGame } from '@/app/data/getLobbyGames'
import { isSearchRescueSupported } from '@/app/data/prototypes/searchRescue'
import { resolveSearchThumbnailSrc } from '@/app/utils/searchThumbnail'

function SearchGameTile({
  game,
  thumbnailBasePath,
  onSelect,
}: {
  game: LobbyGame
  thumbnailBasePath: string
  onSelect: () => void
}) {
  return (
    <Button
      data-testid='search-page-select-tile'
      type='button'
      variant='ghost'
      textWrap
      aria-label={`Open ${game.title}`}
      className='h-24 min-h-0 w-24 min-w-0 flex-shrink-0 overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-0 text-left normal-case tracking-normal'
      onClick={onSelect}
    >
      <span className='block h-full w-full'>
        <img
          src={resolveSearchThumbnailSrc(game, thumbnailBasePath)}
          alt={game.title}
          className='h-full w-full object-cover'
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      </span>
    </Button>
  )
}

function SearchResult({
  game,
  thumbnailBasePath,
  onSelect,
}: {
  game: LobbyGame
  thumbnailBasePath: string
  onSelect: () => void
}) {
  return (
    <Button
      data-testid='search-page-select-result'
      type='button'
      variant='ghost'
      textWrap
      aria-label={`Open ${game.title}`}
      className='h-auto min-h-0 w-full justify-start whitespace-normal rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-3 text-left normal-case tracking-normal'
      onClick={onSelect}
    >
      <span className='flex w-full items-start gap-3 text-left'>
        <span className='flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-base)]'>
          <img
            src={resolveSearchThumbnailSrc(game, thumbnailBasePath)}
            alt=''
            className='h-full w-full object-cover'
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
        </span>
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-sm font-semibold text-[var(--color-text-primary)]'>{game.title}</span>
          <span className='block truncate text-xs capitalize text-[var(--color-text-muted)]'>
            {game.supplierCode.replace(/-/g, ' ')}
          </span>
        </span>
      </span>
    </Button>
  )
}

/**
 * Renders the Search Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SearchPage() {
  const brand = useBrand()
  const brandId = useBrandId()
  const PageShellSlot = useBrandSlot('page-shell')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  const games = useMemo(() => getLobbyGames(brandId), [brandId])
  const filteredGames = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return []

    return games
      .filter(
        (game) =>
          game.title.toLowerCase().includes(normalizedQuery) ||
          game.supplierCode.toLowerCase().includes(normalizedQuery),
      )
      .slice(0, 20)
  }, [games, query])

  const recentlyPlayedGames = useMemo(() => games.slice(0, 6), [games])
  const topGames = useMemo(() => {
    const taggedTopGames = games.filter((game) => game.tags?.includes('top')).slice(0, 10)
    return taggedTopGames.length > 0 ? taggedTopGames : games.slice(0, 10)
  }, [games])

  const handleGameSelect = (game: LobbyGame) => {
    void navigate(buildGameRoute(game.code, brandId))
  }

  if (!PageShellSlot) return null

  const showResults = query.trim().length > 0
  const showEmpty = showResults && filteredGames.length === 0
  const showSearchRescue = showEmpty && isSearchRescueSupported(brandId)

  return (
    <PageShellSlot title='Search Games' showBack playfameHeader='title'>
      <div className='search-page p-4 space-y-6'>
        <label className='block'>
          <span className='sr-only'>Search games</span>
          <Input
            type='search'
            aria-label='Search games'
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
            }}
            placeholder='Search games...'
            className='search-page__input h-12 w-full rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-base)] px-4 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-primary)] focus:outline-none'
          />
        </label>

        {!showResults && recentlyPlayedGames.length > 0 && (
          <section>
            <h2 className='mb-3 text-sm font-semibold text-[var(--color-text-primary)]'>Recently Played</h2>
            <div className='-mx-4 flex gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 scrollbar-hide'>
              {recentlyPlayedGames.map((game) => (
                <SearchGameTile
                  key={game.code}
                  game={game}
                  thumbnailBasePath={thumbnailBasePath}
                  onSelect={() => {
                    handleGameSelect(game)
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {!showResults && topGames.length > 0 && (
          <section>
            <h2 className='mb-3 text-sm font-semibold text-[var(--color-text-primary)]'>Top Games</h2>
            <div className='-mx-4 flex gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 scrollbar-hide'>
              {topGames.map((game) => (
                <SearchGameTile
                  key={game.code}
                  game={game}
                  thumbnailBasePath={thumbnailBasePath}
                  onSelect={() => {
                    handleGameSelect(game)
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {showResults && !showEmpty && (
          <section>
            <h2 className='mb-3 text-sm font-semibold text-[var(--color-text-primary)]'>
              {filteredGames.length} {filteredGames.length === 1 ? 'Result' : 'Results'}
            </h2>
            <div className='space-y-2'>
              {filteredGames.map((game) => (
                <SearchResult
                  key={game.code}
                  game={game}
                  thumbnailBasePath={thumbnailBasePath}
                  onSelect={() => {
                    handleGameSelect(game)
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {showSearchRescue && <SearchRescue query={query} />}

        {showEmpty && !showSearchRescue && (
          <section
            className='flex flex-col items-center justify-center py-12 text-center'
            data-testid='search-page-empty'
          >
            <p className='text-base font-medium text-[var(--color-text-primary)]'>No Results</p>
            <p className='mt-1 text-sm text-[var(--color-text-muted)]'>Sorry, we couldn't find any matches</p>
          </section>
        )}
      </div>
    </PageShellSlot>
  )
}

export default SearchPage
