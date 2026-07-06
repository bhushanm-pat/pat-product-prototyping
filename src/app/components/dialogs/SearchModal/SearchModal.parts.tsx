import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { AnimatePresence, m, type Variants } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { getHighlightedSearchTitleParts, getSearchModalResultCountLabel, type SearchGame } from './SearchModal.model'

const listVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2 },
  },
}

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  autoFocus?: boolean
}

/**
 * Renders the search field and clear action for the modal.
 *
 * @param props - Search value, update callbacks, and autofocus flag.
 * @returns The search input control.
 */
export function SearchInput({ value, onChange, onClear, autoFocus }: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
    }
  }, [autoFocus])

  return (
    <div className='relative'>
      {/* Input - 48px height, 16px border radius per native */}
      <m.input
        ref={inputRef}
        type='text'
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
        }}
        placeholder='Search games...'
        className={cn(
          'w-full h-12 pl-4 pr-16 rounded-2xl',
          'bg-[var(--color-surface-base)] border border-[var(--color-border-subtle)]',
          'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]',
          'focus:outline-none focus:border-[var(--color-cyan-400)] focus:ring-1 focus:ring-[var(--color-cyan-400)]/30',
          'transition-colors duration-200',
        )}
      />

      {/* Clear button */}
      {value && (
        <m.button
          data-testid='search-modal-clear'
          onClick={onClear}
          className='absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase leading-none text-[var(--color-text-muted)] hover:bg-[var(--color-surface-elevated)] transition-colors'
        >
          Clear
        </m.button>
      )}
    </div>
  )
}

interface SearchModalDefaultSectionProps {
  title: string
  games: SearchGame[]
  scrollRef: RefObject<HTMLDivElement | null>
  onGameSelect: (game: SearchGame) => void
}

/**
 * Renders a horizontal game swimlane for the modal default state.
 *
 * @param props - Section title, games, scroll ref, and select callback.
 * @returns A default-state swimlane or null when there are no games.
 */
export function SearchModalDefaultSection({ title, games, scrollRef, onGameSelect }: SearchModalDefaultSectionProps) {
  if (games.length === 0) return null

  return (
    <div className='mb-6'>
      <h3 className='text-sm font-semibold text-[var(--color-text-primary)] mb-3'>{title}</h3>
      <div ref={scrollRef} className='flex gap-3 overflow-x-auto overscroll-x-contain pb-2 -mx-4 px-4 scrollbar-hide'>
        {games.map((game) => (
          <GameTile
            key={game.code}
            game={game}
            onSelect={() => {
              onGameSelect(game)
            }}
          />
        ))}
      </div>
    </div>
  )
}

interface SearchModalResultsProps {
  games: SearchGame[]
  searchQuery: string
  showEmpty: boolean
  showResults: boolean
  onGameSelect: (game: SearchGame) => void
}

/**
 * Renders animated search results or the empty state.
 *
 * @param props - Filtered games, current query, visibility flags, and select callback.
 * @returns The animated search result region.
 */
export function SearchModalResults({
  games,
  searchQuery,
  showEmpty,
  showResults,
  onGameSelect,
}: SearchModalResultsProps) {
  return (
    <AnimatePresence mode='wait'>
      {showResults && !showEmpty && (
        <m.div key='results' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <h3 className='text-sm font-semibold text-[var(--color-text-primary)] mb-3'>
            {getSearchModalResultCountLabel(games.length)}
          </h3>
          <m.div className='space-y-2' variants={listVariants} initial='hidden' animate='visible'>
            {games.map((game) => (
              <GameResultItem
                key={game.code}
                game={game}
                onSelect={() => {
                  onGameSelect(game)
                }}
                highlight={searchQuery}
              />
            ))}
          </m.div>
        </m.div>
      )}

      {/* Empty state - "No Results" */}
      {showEmpty && <SearchModalEmptyState />}
    </AnimatePresence>
  )
}

interface GameTileProps {
  game: SearchGame
  onSelect: () => void
  size?: 'small' | 'normal'
}

function GameTile({ game, onSelect, size = 'normal' }: GameTileProps) {
  const sizeClasses = size === 'small' ? 'w-20 h-20' : 'w-24 h-24'

  return (
    <m.button
      data-testid='search-modal-select'
      onClick={onSelect}
      className={cn(
        'flex-shrink-0 rounded-xl overflow-hidden',
        'bg-[var(--color-surface-base)]',
        'hover:ring-2 hover:ring-[var(--color-cyan-400)] transition-all duration-200',
        sizeClasses,
      )}
    >
      {game.thumbnail ? (
        <img
          src={game.thumbnail}
          alt={game.title}
          className='w-full h-full object-cover'
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : (
        <div className='w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--color-base-10)] to-[var(--color-base-5)]'>
          <span className='text-[10px] font-black uppercase text-[var(--color-text-muted)]'>Game</span>
        </div>
      )}
    </m.button>
  )
}

interface GameResultItemProps {
  game: SearchGame
  onSelect: () => void
  highlight?: string
}

function GameResultItem({ game, onSelect, highlight }: GameResultItemProps) {
  // Highlight matching text
  const highlightedTitle = useMemo(() => {
    const parts = getHighlightedSearchTitleParts(game.title, highlight)

    return parts.map((part, i) =>
      part.highlighted ? (
        <span key={`${part.text}-${String(i)}`} className='text-[var(--color-cyan-400)] font-semibold'>
          {part.text}
        </span>
      ) : (
        part.text
      ),
    )
  }, [game.title, highlight])

  return (
    <m.button
      data-testid='search-modal-select-2'
      variants={itemVariants}
      onClick={onSelect}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl',
        'bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)]',
        'hover:border-[var(--color-cyan-400)]/50 hover:bg-[var(--color-surface-elevated)]',
        'transition-all duration-200 text-left',
      )}
    >
      {/* Game thumbnail */}
      <div className='w-12 h-12 rounded-lg overflow-hidden bg-[var(--color-surface-base)] flex-shrink-0'>
        {game.thumbnail ? (
          <img
            src={game.thumbnail}
            alt={game.title}
            className='w-full h-full object-cover'
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className='w-full h-full flex items-center justify-center'>
            <span className='text-[9px] font-black uppercase text-[var(--color-text-muted)]'>Game</span>
          </div>
        )}
      </div>

      {/* Game info */}
      <div className='flex-1 min-w-0'>
        <p className='text-sm font-medium text-[var(--color-text-primary)] truncate'>{highlightedTitle}</p>
        <p className='text-xs text-[var(--color-text-muted)] truncate capitalize'>
          {game.supplierCode.replace(/-/g, ' ')}
        </p>
      </div>

      <span className='flex-shrink-0 rounded-full border border-[var(--color-border-subtle)] px-2 py-1 text-[10px] font-black uppercase leading-none text-[var(--color-text-muted)]'>
        Play
      </span>
    </m.button>
  )
}

function SearchModalEmptyState() {
  return (
    <m.div
      key='empty'
      className='flex flex-col items-center justify-center py-12'
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <div className='mb-4 rounded-full bg-[var(--color-surface-base)] px-4 py-2 text-[11px] font-black uppercase text-[var(--color-text-muted)]'>
        No Matches
      </div>
      <p className='text-base font-medium text-[var(--color-text-primary)]'>No Results</p>
      <p className='text-sm text-[var(--color-text-muted)] mt-1'>Sorry, we couldn&apos;t find any matches</p>
    </m.div>
  )
}
