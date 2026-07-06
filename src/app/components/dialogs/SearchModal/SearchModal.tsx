/**
 * SearchModal Component
 *
 * A full-screen search modal for finding games.
 * Features:
 * - Search input with instant filtering
 * - Recently Played games section (horizontal scroll of game tiles)
 * - Most Popular Games section
 * - Search results with game tiles
 *
 * Based on native reference: SearchModal + SearchContent from playfame-app
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Modal } from '@/app/components/ui'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import {
  getSearchModalPopularGames,
  getSearchModalRecentGames,
  getSearchModalResults,
  hasSearchModalQuery,
  type SearchGame,
} from './SearchModal.model'
import { SearchInput, SearchModalDefaultSection, SearchModalResults } from './SearchModal.parts'

export type { SearchGame } from './SearchModal.model'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
  games: SearchGame[]
  recentlyPlayedGames?: SearchGame[]
  onGameSelect: (game: SearchGame) => void
}

/**
 * Renders the Search Modal mock UI surface.
 *
 * @param props - Open state, game collections, close handler, and game select callback.
 * @returns JSX for the mock mobile casino experience.
 */
export const SearchModal = ({ isOpen, onClose, games, recentlyPlayedGames = [], onGameSelect }: SearchModalProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const { ref: recentScrollRef } = useDragScroll()
  const { ref: popularScrollRef } = useDragScroll()

  const filteredGames = useMemo(() => getSearchModalResults(games, searchQuery), [games, searchQuery])

  // Most popular games (shown when no search)
  const popularGames = useMemo(() => getSearchModalPopularGames(games), [games])

  // Default mock recently played if none provided
  const recentGames = useMemo(() => getSearchModalRecentGames(games, recentlyPlayedGames), [recentlyPlayedGames, games])

  const handleGameSelect = useCallback(
    (game: SearchGame) => {
      onGameSelect(game)
      setSearchQuery('')
      onClose()
    },
    [onGameSelect, onClose],
  )

  const handleClearSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  // Reset search when closing
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('')
    }
  }, [isOpen])

  const showResults = hasSearchModalQuery(searchQuery)
  const showEmpty = showResults && filteredGames.length === 0

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={true} closeOnBackdropClick={true}>
      <Modal.Content className='px-4 pt-14 pb-6 min-h-[70vh]'>
        {/* Search input */}
        <div className='mb-6'>
          <SearchInput value={searchQuery} onChange={setSearchQuery} onClear={handleClearSearch} autoFocus={isOpen} />
        </div>

        {!showResults && (
          <>
            <SearchModalDefaultSection
              title='Recently Played'
              games={recentGames}
              scrollRef={recentScrollRef}
              onGameSelect={handleGameSelect}
            />
            <SearchModalDefaultSection
              title='Most Popular Games'
              games={popularGames}
              scrollRef={popularScrollRef}
              onGameSelect={handleGameSelect}
            />
          </>
        )}

        {/* Search results */}
        <SearchModalResults
          games={filteredGames}
          searchQuery={searchQuery}
          showEmpty={showEmpty}
          showResults={showResults}
          onGameSelect={handleGameSelect}
        />
      </Modal.Content>
    </Modal>
  )
}

export default SearchModal
