/**
 * SidebarDrawer Component
 *
 * A mobile sidebar drawer matching the native PlayFame MoreMenuContent component.
 * Slides in from the right side when the burger menu is clicked.
 *
 * On mobile web, clicking "Redeem" navigates to /redeem page (NOT a dialog overlay).
 * This matches production behavior where /mobile-redeem is a separate full page.
 *
 * @see native/playfame-app/src/navigation/components/MenuDrawer/MoreMenuContent/
 * @see frontend/b2-playfame-ui/app/[locale]/(pages)/mobile-redeem/page.tsx
 */

import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { cn } from '@/app/utils/cn'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { LoyaltySidebarWidget } from '@/app/components/layout/LoyaltySidebarWidget'
import { FollowingSwimlane } from '@/app/components/layout/FollowingSwimlane'
import { BalanceBlock } from '@/app/components/layout/BalanceBlock'
import { Home, Star, Dices, Heart, Library, Gift, HelpCircle, User, LogOut, Search } from 'lucide-react'
import { m as MotionEl } from 'motion/react'
import { useBrand } from '@/app/brands'
import { useIsFeatureAvailable } from '@/app/brands'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface MenuLinkItem {
  icon: ReactNode
  label: string
  href?: string
  onClick?: () => void
  active?: boolean
}

export interface MenuSection {
  id: string
  items: MenuLinkItem[]
  /** Use secondary padding (wider horizontal) */
  secondary?: boolean
}

export interface SidebarDrawerProps {
  /** Primary menu sections (main navigation) */
  primaryItems?: MenuLinkItem[]
  /** Secondary menu sections (promotions, help, etc.) */
  secondaryItems?: MenuLinkItem[]
  /** Footer menu items (profile, logout) */
  footerItems?: MenuLinkItem[]
  /** Logo image source */
  logoSrc?: string
  /** Optional version string to display in footer */
  version?: string
  /** Callback when logo is clicked */
  onLogoClick?: () => void
  /** Callback when search is clicked */
  onSearchClick?: () => void
  /** Show the Following Swimlane (creator following list). Default true. */
  showFollowing?: boolean
  /** Show the Balance Block (GC/SC balances + actions). Default true. */
  showBalanceBlock?: boolean
  /** Show the Loyalty Sidebar Widget. Default true. */
  showLoyaltyWidget?: boolean
}

/* -----------------------------------------------------------------------------
 * Default Menu Items (matching native app structure)
 * -------------------------------------------------------------------------- */

const DEFAULT_PRIMARY_ITEMS: MenuLinkItem[] = [
  { icon: <Home size={24} />, label: 'Lobby', href: '/' },
  { icon: <Star size={24} />, label: 'For You', href: '/recommended' },
  { icon: <Dices size={24} />, label: 'Social Casino', href: '/slots' },
  { icon: <Heart size={24} />, label: 'Favorites', href: '/slots/favorites' },
  { icon: <Library size={24} />, label: 'Albums', href: '/albums' },
]

const DEFAULT_SECONDARY_ITEMS: MenuLinkItem[] = [
  {
    // Production icon: https://storage.googleapis.com/www.playfame.com/images/menu/chart.svg
    // Icon already has #ECC3FF color, no filter needed
    icon: <img src='/assets/images/icons/chart.svg' alt='' width={24} height={24} />,
    label: 'My Creator Profile',
    href: '/creator/me',
  },
  { icon: <Gift size={24} />, label: 'Promotions', href: '/promotions' },
  { icon: <HelpCircle size={24} />, label: 'Help Center' },
]

const DEFAULT_FOOTER_ITEMS: MenuLinkItem[] = [
  { icon: <User size={24} />, label: 'Profile', href: '/profile' },
  { icon: <User size={24} />, label: 'New Profile', href: '/new-profile' },
  { icon: <LogOut size={24} />, label: 'Logout' },
]

function isCreatorMenuItem(item: MenuLinkItem): boolean {
  return item.href?.startsWith('/creator') === true || /\bcreator\b/i.test(item.label)
}

/* -----------------------------------------------------------------------------
 * SidebarDrawer Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Sidebar Drawer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SidebarDrawer({
  primaryItems = DEFAULT_PRIMARY_ITEMS,
  secondaryItems = DEFAULT_SECONDARY_ITEMS,
  footerItems = DEFAULT_FOOTER_ITEMS,
  logoSrc = '/images/playfame-logo.png',
  version = '1.0.0',
  onLogoClick,
  onSearchClick,
  showFollowing = true,
  showBalanceBlock = true,
  showLoyaltyWidget = true,
}: SidebarDrawerProps) {
  const { isOpen, setOpen } = useSidebarState()
  const drawerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const brand = useBrand()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')
  const visibleSecondaryItems = hasCreators ? secondaryItems : secondaryItems.filter((item) => !isCreatorMenuItem(item))

  // Use ref to track isOpen for escape key handler (avoids re-registering listener)
  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen

  // Check if a menu item is active based on current pathname
  const isItemActive = (href?: string): boolean => {
    if (!href) return false
    // Exact match for home, prefix match for other routes
    if (href === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(href)
  }

  // Handle escape key to close drawer
  // Uses ref to check isOpen to avoid re-registering listener on each toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpenRef.current) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [setOpen])

  // Handle click outside to close
  const handleOverlayClick = () => {
    setOpen(false)
  }

  // Handle logo click - navigate home
  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick()
    } else {
      void navigate('/')
    }
    setOpen(false)
  }

  // Handle search click
  const handleSearchClick = () => {
    if (onSearchClick) {
      onSearchClick()
    }
    // Search is a placeholder for now
  }

  // Render a menu section - matches production structure:
  // <div className={classes.links}> with direct MenuLink children
  const renderMenuSection = (items: MenuLinkItem[], sectionId: string) => {
    if (items.length === 0) return null

    return (
      <div className='sidebar-drawer__links'>
        {items.map((item, index) => {
          const active = item.active ?? isItemActive(item.href)
          return (
            <MotionEl.button
              data-testid='sidebar-close'
              key={`${sectionId}-${String(index)}`}
              type='button'
              className={cn('sidebar-drawer__link', active && 'sidebar-drawer__link--active')}
              onClick={() => {
                if (item.href) {
                  void navigate(item.href)
                }
                item.onClick?.()
                setOpen(false)
              }}
            >
              <span className='sidebar-drawer__link-icon'>{item.icon}</span>
              <div>
                <span className='sidebar-drawer__link-title'>{item.label}</span>
              </div>
            </MotionEl.button>
          )
        })}
      </div>
    )
  }

  // Navigate to /redeem page (matches production mobile web behavior)
  const handleRedeemClick = () => {
    setOpen(false) // Close sidebar first
    void navigate('/redeem')
  }

  return (
    <>
      {/* Overlay backdrop */}
      <div
        data-testid='sidebar-drawer-overlay-click'
        className={cn('sidebar-drawer-overlay', isOpen && 'sidebar-drawer-overlay--open')}
        onClick={handleOverlayClick}
        aria-hidden='true'
      />

      {/* Drawer panel */}
      <div
        data-testid='sidebar-drawer-dialog'
        ref={drawerRef}
        className={cn('sidebar-drawer', isOpen && 'sidebar-drawer--open')}
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label='Menu'
        aria-hidden={!isOpen}
      >
        <div className='sidebar-drawer__content'>
          {/* Header with logo and search */}
          <div className='sidebar-drawer__header'>
            <MotionEl.button
              data-testid='sidebar-drawer-logo-click'
              type='button'
              className='sidebar-drawer__logo'
              onClick={handleLogoClick}
              aria-label='Go to home'
            >
              <img src={logoSrc || brand.logo} alt={brand.label} />
            </MotionEl.button>
            <MotionEl.button
              data-testid='sidebar-drawer-search-click'
              type='button'
              className='sidebar-drawer__search-btn'
              onClick={handleSearchClick}
              aria-label='Search'
            >
              <Search />
            </MotionEl.button>
          </div>

          {/* Balance Block - GC/SC with action buttons */}
          {showBalanceBlock && (
            <div className='sidebar-drawer__balance-block'>
              <BalanceBlock
                onNavigate={() => {
                  setOpen(false)
                }}
                onRedeemClick={handleRedeemClick}
              />
            </div>
          )}

          {/* Loyalty Progress Widget */}
          {showLoyaltyWidget && (
            <div className='sidebar-drawer__loyalty-widget'>
              <LoyaltySidebarWidget
                data-testid='sidebar-drawer-open'
                onClick={() => {
                  setOpen(false)
                }}
              />
            </div>
          )}

          {/* Primary menu section (Lobby, For You, Social Casino, etc.) */}
          {renderMenuSection(primaryItems, 'primary')}

          {/* Following Swimlane (web-only feature) */}
          {showFollowing && hasCreators && (
            <div className='sidebar-drawer__following-swimlane'>
              <FollowingSwimlane
                onCreatorClick={() => {
                  setOpen(false)
                }}
              />
            </div>
          )}

          {/* Secondary + Footer menu section (Promotions, Help Center, Profile, Logout) */}
          {renderMenuSection([...visibleSecondaryItems, ...footerItems], 'secondary')}

          {/* Version */}
          <div className='sidebar-drawer__version'>v{version}</div>
        </div>
      </div>
    </>
  )
}

SidebarDrawer.displayName = 'SidebarDrawer'

export default SidebarDrawer
