/**
 * GameViewHeader
 *
 * Header component for the game view screen.
 * Matches native GameScreenHeader/portrait layout exactly.
 *
 * Native structure (portrait mode):
 * - Left: GameScreenMenu (hamburger 32x32) + Logo (48x48 square)
 * - Center: InPlayHeaderIcons (Loyalty static, then dynamic offer icons)
 * - Right: Get Coins button (height: 32px, fontSize: 12px, fontWeight: 600)
 *
 * Questline icons are hidden after navigation when:
 * - Expired with no claimable rewards
 * - Expired with grace period also expired
 * - Completed with all rewards claimed
 *
 * @see native/playfame-app/src/screens/GameScreen/components/GameScreenHeader/portrait
 */

import { useState } from 'react'
import { ArrowLeft, Heart, Search, Grid3X3 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBrand } from '@/app/brands'
import { DynamicInPlayIcon } from './DynamicInPlayIcon'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { CreatorBar } from '@/app/components/layout/CreatorBar'
import { useCreatorMode } from '@/app/stores/features/useCreatorStore'
import { useIsFeatureAvailable } from '@/app/brands'
import { sx } from '@/shared/utils/sx'
import {
  BrandLogoLink,
  ExpandableGameMenu,
  GetCoinsButton,
  InPlayIconsLane,
  MenuCloseOverlay,
  type ExpandableGameMenuItem,
} from './GameViewHeader.parts'

interface GameViewHeaderProps {
  /** Game code/id for context */
  gameCode?: string
  /** Handler for loyalty icon click */
  onLoyaltyClick?: () => void
}

/**
 * Renders the Game View Header mock UI surface.
 *
 * @param props - Header callbacks and game context.
 * @returns JSX for the mock mobile casino experience.
 */
export function GameViewHeader({ onLoyaltyClick }: GameViewHeaderProps) {
  const navigate = useNavigate()
  const brand = useBrand()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const isCreatorMode = useCreatorMode()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')

  // Enable mouse drag-to-scroll for the in-play header icons
  const { ref: dragScrollRef } = useDragScroll()

  // Get dynamic icon slots, hiding expired/completed questlines after navigation
  const slots = useIconSlots({ showInactive: false })

  const handleBack = () => {
    void navigate(-1)
  }

  const handleGetCoins = () => {
    void navigate('/shop')
  }

  const toggleMenu = () => {
    setMenuOpen((prev) => !prev)
  }

  const toggleFavorite = () => {
    setIsFavorite((prev) => !prev)
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const goHome = () => {
    void navigate('/')
    closeMenu()
  }

  const menuItems: ExpandableGameMenuItem[] = [
    {
      title: 'Back',
      icon: <ArrowLeft size={18} style={sx({ color: 'var(--color-base-60)' })} />,
      onClick: handleBack,
    },
    {
      title: 'Favourites',
      icon: (
        <Heart
          size={18}
          style={sx({ color: 'var(--color-base-60)' })}
          fill={isFavorite ? 'currentColor' : 'transparent'}
        />
      ),
      onClick: toggleFavorite,
    },
    {
      title: 'Search',
      icon: <Search size={18} style={sx({ color: 'var(--color-base-60)' })} />,
      onClick: closeMenu,
    },
    {
      title: 'Home',
      icon: <Grid3X3 size={18} style={sx({ color: 'var(--color-base-60)' })} />,
      onClick: goHome,
    },
  ]

  const dynamicInPlayIcons = slots.map((slot) => <DynamicInPlayIcon key={slot.slotId} slot={slot} />)

  // Creator Mode: Show Creator Bar instead of regular game header
  if (hasCreators && isCreatorMode) {
    return (
      <header
        className='header header--creator'
        style={sx({
          height: '48px',
          backgroundColor: 'var(--color-header-background)',
        })}
      >
        <CreatorBar />
      </header>
    )
  }

  return (
    <header
      className='flex items-center justify-between w-full px-3 relative z-[3]'
      style={sx({
        backgroundColor: 'var(--color-header-background)',
        height: '48px',
        columnGap: '12px',
        overflow: 'visible',
      })}
    >
      {/* Left side: Menu and Logo */}
      <div className='flex items-center gap-2 relative z-[5]'>
        <ExpandableGameMenu isOpen={menuOpen} items={menuItems} onToggle={toggleMenu} />

        {/* Logo */}
        <BrandLogoLink logo={brand.logo} label={brand.label} />
      </div>

      {/* Center: In-Play Header Icons */}
      <InPlayIconsLane dragScrollRef={dragScrollRef} onLoyaltyClick={onLoyaltyClick}>
        {dynamicInPlayIcons}
      </InPlayIconsLane>

      {/* Right side: Get Coins button */}
      <GetCoinsButton data-testid='game-view-header-get-coins' onClick={handleGetCoins} />

      {/* Click-outside overlay to close menu */}
      {menuOpen && <MenuCloseOverlay onClose={closeMenu} />}
    </header>
  )
}
