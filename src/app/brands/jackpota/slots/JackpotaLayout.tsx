import { useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import mockJackpotaLobbyData from '@/app/data/lobby/mockJackpotaLobbyData'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { useInboxActions, useUnreadCount } from '@/app/stores/features/useInboxStore'
import { useFavoriteGamesForBrand } from '@/app/stores/features/useFavoriteGamesStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'
import { cn } from '@/app/utils/cn'
import {
  JACKPOTA_ACCORDION_ICON,
  JACKPOTA_BOTTOM_BELL_ICON,
  JACKPOTA_BOTTOM_CLOSE_ICON,
  JACKPOTA_BOTTOM_MENU_ICON,
  JACKPOTA_BOTTOM_SEARCH_ICON,
  JACKPOTA_CATEGORY_LINKS,
  JACKPOTA_FAVORITE_ICON,
  JACKPOTA_GC_ICON,
  JACKPOTA_GIFT_ICON,
  JACKPOTA_RECENT_ICON,
  JACKPOTA_SC_ICON,
} from './JackpotaLayoutData'
import { JackpotaSidebarDrawer } from './JackpotaSidebarDrawer'

interface JackpotaHeaderProps {
  title?: string
  showBack?: boolean
  onMenu?: () => void
  menuOpen?: boolean
  variant?: 'lobby' | 'page'
}

interface JackpotaBottomBarProps {
  active?: 'home' | 'games' | 'shop' | 'search'
}

interface JackpotaPageLayoutProps {
  children: ReactNode
  title?: string
  showBack?: boolean
  hideBottomBar?: boolean
  activeBottomNav?: JackpotaBottomBarProps['active']
}

function isActivePath(pathname: string, href: string): boolean {
  if ((pathname === '/' || pathname === '/home') && href === '/home') return true
  return pathname === href
}

/**
 * Renders the Jackpota Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaHeader({ title, showBack, onMenu, menuOpen = false, variant = 'page' }: JackpotaHeaderProps) {
  void onMenu
  void menuOpen

  const brand = useBrand()
  const navigate = useNavigate()
  const isLobbyHeader = variant === 'lobby' && !title && !showBack
  const giftIcon = brand.headerGiftIcon ?? JACKPOTA_GIFT_ICON

  return (
    <header data-testid='jackpota-app-bar' className='jackpota-app-header'>
      <div className='jackpota-app-header__logo-holder'>
        <Link data-testid='jackpota-logo-link' to='/home' className='jackpota-app-header__logo-link'>
          <img src={brand.logo} alt={brand.label} className='jackpota-app-header__logo' />
        </Link>
      </div>

      <div className='jackpota-app-header__questline-slot' aria-hidden='true' />

      <Button
        data-testid='jackpota-header-gift'
        type='button'
        variant='ghost'
        size='xs'
        className='jackpota-app-header__gift-btn'
        aria-label='Special Offers'
        onClick={() => {
          void navigate('/gold-coins')
        }}
      >
        <img
          data-testid='jackpota-header-gift-icon'
          src={giftIcon}
          alt='Special Offers'
          className='jackpota-app-header__gift-img'
        />
        {isLobbyHeader && <span className='jackpota-app-header__badge'>3</span>}
      </Button>
    </header>
  )
}

/**
 * Renders the Jackpota Bottom Bar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaBottomBar({ active = 'home' }: JackpotaBottomBarProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const { gc, sc } = useWalletBalance()
  const { canClaim: dailyRewardAvailable } = useDailyBonusData()
  const { openInbox } = useInboxActions()
  const unreadCount = useUnreadCount()
  const { isOpen: menuOpen, toggle: toggleMenu } = useSidebarState()
  const gcIcon = brand.currencyIcons?.gc ?? JACKPOTA_GC_ICON
  const scIcon = brand.currencyIcons?.sc ?? JACKPOTA_SC_ICON

  return (
    <nav data-testid='jackpota-bottom-bar' className='jackpota-bottom-bar' aria-label='Bottom navigation'>
      <div className='jackpota-bottom-bar__cash-shop'>
        <div className='jackpota-bottom-bar__balances'>
          <span className='jackpota-bottom-bar__wallet-label'>Wallet</span>
          <span className='jackpota-bottom-bar__balance'>
            <img
              data-testid='jackpota-bottom-gc-icon'
              src={gcIcon}
              alt='GC'
              className='jackpota-bottom-bar__coin-icon'
            />
            <span className='jackpota-bottom-bar__balance-text'>
              GC {gc.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </span>
          <span className='jackpota-bottom-bar__balance'>
            <img
              data-testid='jackpota-bottom-sc-icon'
              src={scIcon}
              alt='SC'
              className='jackpota-bottom-bar__coin-icon'
            />
            <span className='jackpota-bottom-bar__balance-text'>
              SC {sc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </span>
        </div>
        <Button
          data-testid='jackpota-bottom-get-coins'
          type='button'
          variant='ghost'
          size='xs'
          className={cn('jackpota-bottom-bar__cta', active === 'shop' && 'jackpota-bottom-bar__cta--active')}
          aria-label={dailyRewardAvailable ? 'Get Coins — free daily reward available' : 'Get Coins'}
          onClick={() => {
            void navigate('/gold-coins')
          }}
        >
          Get Coins
          <span className='jackpota-bottom-bar__cta-label'>Shop</span>
          {dailyRewardAvailable && <span className='jackpota-bottom-bar__cta-dot' aria-hidden='true' />}
        </Button>
      </div>
      <div className='jackpota-bottom-bar__menu-actions'>
        <Button
          data-testid='jackpota-bottom-notifications'
          type='button'
          variant='ghost'
          size='xs'
          className='jackpota-bottom-bar__icon-btn jackpota-bottom-bar__notification-btn'
          aria-label='Notifications'
          onClick={openInbox}
        >
          <span className='jackpota-bottom-bar__badge-wrap'>
            <img src={JACKPOTA_BOTTOM_BELL_ICON} alt='' className='jackpota-bottom-bar__bell-icon' />
            {unreadCount > 0 && <span className='jackpota-bottom-bar__dot' />}
          </span>
          <span className='jackpota-bottom-bar__action-label'>Alerts</span>
        </Button>
        <Button
          data-testid='jackpota-bottom-search'
          type='button'
          variant='ghost'
          size='xs'
          className='jackpota-bottom-bar__icon-btn'
          aria-label='Search'
          onClick={() => {
            void navigate('/search')
          }}
        >
          <img src={JACKPOTA_BOTTOM_SEARCH_ICON} alt='' className='jackpota-bottom-bar__image' />
          <span className='jackpota-bottom-bar__action-label'>Search</span>
        </Button>
        <Button
          data-testid='jackpota-bottom-menu'
          type='button'
          variant='ghost'
          size='xs'
          className='jackpota-bottom-bar__icon-btn'
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={toggleMenu}
        >
          <span className='jackpota-bottom-bar__badge-wrap'>
            <img
              src={menuOpen ? JACKPOTA_BOTTOM_CLOSE_ICON : JACKPOTA_BOTTOM_MENU_ICON}
              alt=''
              className='jackpota-bottom-bar__image'
            />
            {!menuOpen && <span className='jackpota-bottom-bar__dot' />}
          </span>
          <span className='jackpota-bottom-bar__action-label'>Menu</span>
        </Button>
      </div>
    </nav>
  )
}

/**
 * Renders the Jackpota Category Navigation mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaCategoryNavigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const { ref: dragScrollRef } = useDragScroll()

  return (
    <div className='jackpota-category-nav'>
      <div ref={dragScrollRef} className='jackpota-category-nav__scroll'>
        {JACKPOTA_CATEGORY_LINKS.map(({ id, label, href, icon }) => (
          <a
            key={id}
            data-testid='jackpota-category-navigation-a'
            href={href}
            className={cn(
              'jackpota-category-pill',
              isActivePath(location.pathname, href) && 'jackpota-category-pill--active',
            )}
            onClick={(event) => {
              event.preventDefault()
              void navigate(href)
            }}
          >
            <img src={icon} alt='' className='jackpota-category-pill__icon' />
            <span className='jackpota-category-pill__label'>{label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

/**
 * Renders the Jackpota Expandable Categories mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaExpandableCategories() {
  const [activeTab, setActiveTab] = useState<'recently' | 'favorites' | null>(null)
  const brand = useBrand()
  const { ref: dragScrollRef } = useDragScroll()
  const favoriteGames = useFavoriteGamesForBrand(brand.id)

  const recentGames = useMemo(
    () => mockJackpotaLobbyData.categories.find((category) => category.code === 'last_played')?.products ?? [],
    [],
  )
  const activeGames = activeTab === 'recently' ? recentGames : activeTab === 'favorites' ? favoriteGames : []
  const thumbnailBase = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  return (
    <div className='jackpota-expandable-cats'>
      <div className='jackpota-expandable-cats__tabs'>
        <Button
          data-testid='jackpota-expandable-recently'
          type='button'
          variant='ghost'
          size='xs'
          className={cn(
            'jackpota-expandable-cats__tab',
            activeTab === 'recently' && 'jackpota-expandable-cats__tab--active',
          )}
          onClick={() => {
            setActiveTab((current) => (current === 'recently' ? null : 'recently'))
          }}
        >
          <img src={JACKPOTA_RECENT_ICON} alt='' className='jackpota-expandable-cats__tab-icon' />
          <span className='jackpota-expandable-cats__tab-label'>Recently Played</span>
          <img src={JACKPOTA_ACCORDION_ICON} alt='' className='jackpota-expandable-cats__chevron' />
        </Button>
        <Button
          data-testid='jackpota-expandable-favorites'
          type='button'
          variant='ghost'
          size='xs'
          className={cn(
            'jackpota-expandable-cats__tab',
            activeTab === 'favorites' && 'jackpota-expandable-cats__tab--active',
          )}
          onClick={() => {
            setActiveTab((current) => (current === 'favorites' ? null : 'favorites'))
          }}
        >
          <img src={JACKPOTA_FAVORITE_ICON} alt='' className='jackpota-expandable-cats__tab-icon' />
          <span className='jackpota-expandable-cats__tab-label'>Favorites</span>
          <img src={JACKPOTA_ACCORDION_ICON} alt='' className='jackpota-expandable-cats__chevron' />
        </Button>
      </div>

      {activeTab && activeGames.length > 0 && (
        <div className='jackpota-expandable-cats__panel'>
          <div ref={dragScrollRef} className='jackpota-expandable-cats__games'>
            {activeGames.map((game) => (
              <img
                key={game.code}
                src={`${thumbnailBase}/${game.code}.webp`}
                alt={game.title}
                className='jackpota-expandable-cats__game-thumb'
                loading='lazy'
                onError={(event) => {
                  event.currentTarget.src = brand.placeholderImageUrl ?? '/assets/images/jackpota/chest.png'
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Renders the Jackpota Page Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaPageLayout({
  children,
  title,
  showBack = true,
  hideBottomBar = false,
  activeBottomNav,
}: JackpotaPageLayoutProps) {
  const { isOpen, toggle } = useSidebarState()

  return (
    <section id='root-layout' className='relative flex min-h-full flex-col'>
      <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card'>
        <JackpotaHeader title={title} showBack={showBack} menuOpen={isOpen} onMenu={toggle} />
        <div className='main-container limited flex-1 jackpota-page-layout__content'>{children}</div>
        {!hideBottomBar && <JackpotaBottomBar active={activeBottomNav} />}
      </main>
      <JackpotaSidebarDrawer />
    </section>
  )
}

export { JACKPOTA_CATEGORY_LINKS }
