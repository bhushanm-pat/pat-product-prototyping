import { useMemo } from 'react'
import { Heart, Menu, Search, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import type { BrandGameHeaderSlotProps } from '@/app/brands/_slotTypes'
import { useBrand } from '@/app/brands'
import { DynamicInPlayIcon } from '@/app/components/game/DynamicInPlayIcon'
import { Button } from '@/app/components/ui/Button'
import { getLobbyGameByCode } from '@/app/data/getLobbyGames'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useFavoriteGameActions, useFavoriteGameState } from '@/app/stores/features/useFavoriteGamesStore'

import { B2BrandSidebarDrawer } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/**
 * Renders the shared B2 in-game header with feature icons, favorite state, and chrome actions.
 *
 * @param props - Game header props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @param props.gameCode - Optional active game code used to resolve favorite state.
 * @returns The B2 in-game header and sidebar drawer.
 */
export function B2BrandGameHeader({ config, ...props }: BrandGameHeaderSlotProps & { config: B2BrandLayoutConfig }) {
  const brand = useBrand()
  const navigate = useNavigate()
  const { isOpen: menuOpen, toggle: toggleMenu } = useSidebarState()
  const { ref: dragScrollRef } = useDragScroll()
  const slots = useIconSlots({ showInactive: false })
  const game = useMemo(
    () => (props.gameCode ? getLobbyGameByCode(config.brandId, props.gameCode) : null),
    [config.brandId, props.gameCode],
  )
  const { isFavorite } = useFavoriteGameState(config.brandId, props.gameCode)
  const { toggleFavorite } = useFavoriteGameActions()

  return (
    <>
      <header className='b2-brand-game-header'>
        <Link
          to='/home'
          className='b2-brand-game-header__logo-link'
          data-testid={`${config.testIdPrefix}-game-header-home-link`}
        >
          <img src={brand.logo} alt={brand.label} className='b2-brand-game-header__logo' />
        </Link>

        {slots.length > 0 ? (
          <div ref={dragScrollRef} className='b2-brand-game-header__feature-icons in-play-header-icons'>
            {slots.map((slot) => (
              <DynamicInPlayIcon key={slot.slotId} slot={slot} />
            ))}
          </div>
        ) : null}

        <div className='b2-brand-game-header__actions'>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-game-header__icon-btn'
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            data-testid={`${config.testIdPrefix}-game-header-favorite`}
            disabled={!game}
            onClick={() => {
              if (game) toggleFavorite(config.brandId, game)
            }}
          >
            <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-game-header__coins-btn'
            data-testid={`${config.testIdPrefix}-game-header-get-coins`}
            onClick={() => {
              void navigate('/gold-coins')
            }}
          >
            {brand.ctaLabel ?? 'Get Coins'}
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-game-header__icon-btn'
            aria-label='Search'
            data-testid={`${config.testIdPrefix}-game-header-search`}
            onClick={() => {
              void navigate('/search')
            }}
          >
            <Search size={18} />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-game-header__icon-btn'
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            data-testid={`${config.testIdPrefix}-game-header-menu`}
            onClick={toggleMenu}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>
        </div>
      </header>
      <B2BrandSidebarDrawer config={config} />
    </>
  )
}
