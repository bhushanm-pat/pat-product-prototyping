/**
 * MBGameHeader — MegaBonanza native GameScreenHeader portrait baseline.
 *
 * Native layout:
 * - Left: back button plus logo
 * - Center: active in-play feature entries
 * - Right: favorite, search, Get Coins
 *
 * @param props - Slot props accepted for compatibility with the shared game page
 * @returns MegaBonanza game header
 *
 * @example
 * ```tsx
 * <MBGameHeader gameCode='example-game' onLoyaltyClick={() => {}} />
 * ```
 */

import { useCallback, useMemo } from 'react'
import { ArrowLeft, Heart, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import type { BrandGameHeaderSlotProps } from '@/app/brands/_slotTypes'
import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { DynamicInPlayIcon } from '@/app/components/game/DynamicInPlayIcon'
import { getLevelByXP } from '@/app/data/loyaltyLevels'
import { getLobbyGameByCode } from '@/app/data/getLobbyGames'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import { useFavoriteGameActions, useFavoriteGameState } from '@/app/stores/features/useFavoriteGamesStore'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'

const GAME_HEADER_ICON_LIMIT = 2

/**
 * Renders the MBGame Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBGameHeader({ gameCode, onLoyaltyClick }: BrandGameHeaderSlotProps) {
  const navigate = useNavigate()
  const brand = useBrand()
  const { ref: dragScrollRef } = useDragScroll()
  const slots = useIconSlots({ showInactive: false })
  const visibleSlots = slots.slice(0, GAME_HEADER_ICON_LIMIT)
  const { xp } = useLoyaltyData()
  const loyaltyLevel = useMemo(() => getLevelByXP(xp), [xp])
  const game = useMemo(() => (gameCode ? getLobbyGameByCode(brand.id, gameCode) : null), [brand.id, gameCode])
  const { isFavorite } = useFavoriteGameState(brand.id, gameCode)
  const { toggleFavorite: toggleFavoriteGame } = useFavoriteGameActions()

  const handleBack = useCallback(() => {
    void navigate(-1)
  }, [navigate])

  const handleGetCoins = useCallback(() => {
    void navigate('/gold-coins')
  }, [navigate])

  const handleToggleFavorite = useCallback(() => {
    if (game) {
      toggleFavoriteGame(brand.id, game)
    }
  }, [brand.id, game, toggleFavoriteGame])

  const handleSearch = useCallback(() => {
    void navigate('/search')
  }, [navigate])

  return (
    <header className='mb-game-header'>
      <div className='mb-game-header__left'>
        <Button
          data-testid='mbgame-header-back'
          variant='ghost'
          className='mb-game-header__back-btn'
          onClick={handleBack}
          aria-label='Go back'
        >
          <ArrowLeft size={16} />
        </Button>

        <Link data-testid='mbgame-header-home-link' to='/' className='mb-game-header__logo-link'>
          <img src={brand.logo} alt={brand.label} className='mb-game-header__logo' />
        </Link>
      </div>

      {visibleSlots.length > 0 && (
        <div ref={dragScrollRef} className='mb-game-header__feature-icons in-play-header-icons'>
          {visibleSlots.map((slot) => (
            <DynamicInPlayIcon key={slot.slotId} slot={slot} />
          ))}
        </div>
      )}

      <div className='mb-game-header__right'>
        {onLoyaltyClick && (
          <Button
            data-testid='mbgame-header-loyalty'
            variant='ghost'
            className='mb-game-header__icon-btn mb-game-header__loyalty'
            aria-label={`Loyalty Lounge — level ${String(loyaltyLevel.rank)}, ${loyaltyLevel.name}`}
            onClick={onLoyaltyClick}
          >
            {/* key remounts the disc when the rank changes so the gold
                level-up pulse plays exactly once per level gained */}
            <span key={loyaltyLevel.rank} className='mb-game-header__loyalty-rank' aria-hidden='true'>
              {loyaltyLevel.rank}
            </span>
          </Button>
        )}

        <Button
          data-testid='mbgame-header-toggle-favorite'
          variant='ghost'
          className='mb-game-header__icon-btn'
          disabled={!game}
          onClick={handleToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart
            size={20}
            fill={isFavorite ? 'var(--color-accent-secondary-75)' : 'none'}
            color={isFavorite ? 'var(--color-accent-secondary-75)' : 'currentColor'}
          />
        </Button>

        <Button
          data-testid='mbgame-header-search'
          variant='ghost'
          className='mb-game-header__icon-btn'
          aria-label='Search'
          onClick={handleSearch}
        >
          <Search size={20} />
        </Button>

        <Button
          data-testid='mbgame-header-get-coins'
          variant='action'
          className='mb-game-header__coins-btn'
          onClick={handleGetCoins}
        >
          Get Coins
        </Button>
      </div>
    </header>
  )
}
