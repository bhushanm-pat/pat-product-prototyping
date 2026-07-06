import { useCallback, useMemo } from 'react'
import { Heart } from 'lucide-react'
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
import { JACKPOTA_BOTTOM_CLOSE_ICON, JACKPOTA_BOTTOM_MENU_ICON } from './JackpotaLayoutData'
import { JackpotaSidebarDrawer } from './JackpotaSidebarDrawer'

const JACKPOTA_GIFT_ICON = '/assets/images/jackpota/icons/gift_icon_mobile.png'
const GAME_HEADER_ICON_LIMIT = 2

/**
 * Renders the Jackpota Game Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaGameHeader({ gameCode }: BrandGameHeaderSlotProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const { isOpen: menuOpen, toggle: toggleMenu } = useSidebarState()
  const { ref: dragScrollRef } = useDragScroll()
  const slots = useIconSlots({ showInactive: false })
  const visibleSlots = slots.slice(0, GAME_HEADER_ICON_LIMIT)
  const giftIcon = brand.headerGiftIcon ?? JACKPOTA_GIFT_ICON
  const game = useMemo(() => (gameCode ? getLobbyGameByCode(brand.id, gameCode) : null), [brand.id, gameCode])
  const { isFavorite } = useFavoriteGameState(brand.id, gameCode)
  const { toggleFavorite: toggleFavoriteGame } = useFavoriteGameActions()

  const handleShop = useCallback(() => {
    void navigate('/gold-coins')
  }, [navigate])

  const handleFavorite = useCallback(() => {
    if (game) {
      toggleFavoriteGame(brand.id, game)
    }
  }, [brand.id, game, toggleFavoriteGame])

  return (
    <>
      <header className='jackpota-game-header'>
        <Link data-testid='jackpota-game-header-home-link' to='/home' className='jackpota-game-header__logo-link'>
          <img src={brand.logo} alt={brand.label} className='jackpota-game-header__logo' />
        </Link>

        <div ref={dragScrollRef} className='jackpota-game-header__feature-icons in-play-header-icons'>
          {visibleSlots.map((slot) => (
            <DynamicInPlayIcon key={slot.slotId} slot={slot} />
          ))}
        </div>

        <div className='jackpota-game-header__actions'>
          <Button
            data-testid='jackpota-game-header-favorite'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-game-header__favorite'
            disabled={!game}
            onClick={handleFavorite}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
          </Button>
          <Button
            data-testid='jackpota-game-header-get-coins'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-game-header__get-coins'
            onClick={handleShop}
          >
            Get Coins
          </Button>
          <Button
            data-testid='jackpota-game-header-special-offer'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-game-header__special-offer'
            onClick={handleShop}
            aria-label='Special Offers'
          >
            <img
              data-testid='jackpota-game-header-get-coins-icon'
              src={giftIcon}
              alt='Special Offers'
              className='jackpota-game-header__special-offer-icon'
            />
          </Button>
          <Button
            data-testid='jackpota-game-header-menu'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-game-header__menu'
            onClick={toggleMenu}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <img
              src={menuOpen ? JACKPOTA_BOTTOM_CLOSE_ICON : JACKPOTA_BOTTOM_MENU_ICON}
              alt=''
              className='jackpota-game-header__menu-icon'
            />
          </Button>
        </div>
      </header>
      <JackpotaSidebarDrawer reserveBottomBar={false} />
    </>
  )
}

export default JackpotaGameHeader
