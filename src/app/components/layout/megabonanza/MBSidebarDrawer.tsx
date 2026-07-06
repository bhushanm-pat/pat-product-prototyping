/**
 * MBSidebarDrawer — MegaBonanza drawer menu
 *
 * Layout from production web MenuMobile/More drawer:
 *   Logo
 *   Balance block with Get Coins/Redeem
 *   Loyalty sidebar widget
 *   Primary menu links from brands/megabonanza/config/primaryMenuLinks.json
 *   Secondary/tertiary logged-in SC links
 *   Social links and version
 *
 * @see native/megabonanza/src/navigation/components/DrawerMenu/index.tsx
 * @see native/megabonanza/src/navigation/components/DrawerMenu/styles.ts
 * @see native/megabonanza/src/navigation/components/DrawerMenu/components/BalanceInfo/
 * @see native/megabonanza/src/navigation/components/DrawerMenu/components/DrawerMenuLinks/constants.tsx
 * @see native/megabonanza/src/theme/theme/navigation.ts — drawer colors
 */

import { useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { cn } from '@/app/utils/cn'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { useBrand } from '@/app/brands'
import { MBLoyaltySidebarWidget } from './MBLoyaltySidebarWidget'
import { MBLoyaltyWidgetStatus } from './MBLoyaltyWidgetStatus'
import { MBReferFriendSidebarWidget } from './MBReferFriendSidebarWidget'
import { PlayPaceCard } from '@/app/components/play-pace'
import { TrailJournalDrawerIcon } from '@/app/components/frontier-trail/TrailJournalDrawerIcon'
import { ClipboardList, LogOut, Shield, Sparkles, User } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import type { ReactNode } from 'react'
import type { BrandSocialLink } from '@/app/brands'

interface MBMenuItem {
  icon: ReactNode
  label: string
  href?: string
  children?: MBMenuItem[]
  dividerAfter?: boolean
}

const CATEGORY_ICON_BASE = '/assets/images/megabonanza/category-icons'

const iconImg = (file: string, className = 'mb-drawer__link-img') => (
  <img src={`${CATEGORY_ICON_BASE}/${file}`} alt='' className={className} width={20} height={20} />
)

/** @see brands/megabonanza/config/primaryMenuLinks.json */
const PRIMARY_LINKS: MBMenuItem[] = [
  { icon: iconImg('home.svg'), label: 'Lobby', href: '/' },
  { icon: iconImg('top_game.svg'), label: 'Best For You', href: '/games/slots/best-for-you' },
  { icon: iconImg('top_game.svg'), label: 'Favorite Games', href: '/games/slots/favorites' },
  { icon: iconImg('recently_played.svg'), label: 'Recently Played', href: '/games/slots/recently-played' },
  {
    icon: iconImg('social_casino.svg'),
    label: 'Social Casino',
    children: [
      { icon: iconImg('slots.svg'), label: 'Independence', href: '/games/slots/spindependence-day' },
      { icon: iconImg('popular_games.svg'), label: 'Top Games', href: '/games/slots/popular' },
      { icon: iconImg('slots.svg'), label: "Santa's Selection", href: '/games/slots/santas-selection' },
      { icon: iconImg('slots.svg'), label: 'Anniversary', href: '/games/slots/anniversary' },
      { icon: iconImg('new_releases.svg'), label: 'Recommended New', href: '/games/slots/recommended-new' },
      { icon: iconImg('hold_and_win.svg'), label: 'Hold & Win', href: '/games/slots/hold-and-win' },
      { icon: iconImg('live_casino.svg'), label: 'Live Casino', href: '/games/live-dealer' },
      { icon: iconImg('suit.svg'), label: 'Classic', href: '/games/slots/classic-games' },
      { icon: iconImg('m.svg'), label: 'Megaways', href: '/games/slots/megaways' },
      { icon: iconImg('gilded.svg'), label: 'Gilded', href: '/games/slots/gilded-games' },
      { icon: iconImg('slingo.svg'), label: 'Cascading', href: '/games/slots/cascading-n-tumble' },
      { icon: iconImg('new_releases.svg'), label: 'New', href: '/games/slots/newest' },
      { icon: iconImg('slots.svg'), label: 'Slots', href: '/games/slots' },
      { icon: iconImg('feature.svg'), label: 'Feature', href: '/games/slots/play-the-feature' },
      { icon: iconImg('exlusive_gc_games.svg'), label: 'Exclusive GC', href: '/games/slots/exclusive-gc' },
      { icon: iconImg('auto-mode.svg'), label: 'Unlimited Play', href: '/games/slots/unlimited-play' },
    ],
  },
]

/** @see brands/megabonanza/config/secondaryMenuLinks.json */
const SECONDARY_LINKS: MBMenuItem[] = [
  { icon: <TrailJournalDrawerIcon />, label: 'Trail Journal', href: '/albums' },
  { icon: iconImg('promos.svg'), label: 'Promotions', href: '/promotions' },
  { icon: iconImg('invite.svg'), label: 'Refer a Friend', href: '/refer-friend' },
  { icon: iconImg('help.svg'), label: 'Help Centre', href: 'https://support.megabonanza.com/hc/en-us' },
  { icon: <Shield size={20} />, label: 'Player Safety', href: '/player-safety' },
]

const ACCOUNT_LINKS: MBMenuItem[] = [
  // Profile is the shippable MVP (/my-profile and /profile both serve
  // ProfilePage). New Profile links to the gamified light-tower prototype.
  { icon: <User size={20} />, label: 'Profile', href: '/my-profile' },
  { icon: <Sparkles size={20} />, label: 'New Profile', href: '/new-profile' },
  { icon: <ClipboardList size={20} />, label: 'Transaction History', href: '/transactions' },
]

const LOGOUT_LINK: MBMenuItem = { icon: <LogOut size={20} />, label: 'Logout' }

const SOCIAL_ICON_PATHS: Record<string, { size: number; path: string }> = {
  facebook: {
    size: 20,
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  instagram: {
    size: 20,
    path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
  },
  twitter: {
    size: 18,
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  tiktok: {
    size: 18,
    path: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  },
}

function MBDrawerSocialLink({ social }: { social: BrandSocialLink }) {
  const icon = SOCIAL_ICON_PATHS[social.id]
  if (!icon) return null

  return (
    <a
      href={social.url}
      className='mb-drawer__social-link'
      aria-label={social.label}
      target='_blank'
      rel='noopener noreferrer'
    >
      <svg width={icon.size} height={icon.size} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
        <path d={icon.path} />
      </svg>
    </a>
  )
}

/**
 * Renders the MBSidebar Drawer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBSidebarDrawer() {
  const { isOpen, setOpen } = useSidebarState()
  const drawerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const brand = useBrand()
  const { gc, sc } = useWalletBalance()

  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen

  const isActive = (href?: string): boolean => {
    if (!href) return false
    return href === '/' ? location.pathname === '/' : location.pathname.startsWith(href)
  }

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

  const handleNavigate = (href?: string) => {
    if (href) {
      if (href.startsWith('http')) {
        window.location.href = href
        setOpen(false)
        return
      }

      void navigate(href)
    }
    setOpen(false)
  }

  const renderLink = (item: MBMenuItem, key: string, nested = false) => (
    <div key={key}>
      <MotionEl.button
        data-testid='mbsidebar-drawer-navigate'
        type='button'
        className={cn(
          'mb-drawer__link',
          nested && 'mb-drawer__link--nested',
          item.children && 'mb-drawer__link--group',
          isActive(item.href) && 'mb-drawer__link--active',
        )}
        onClick={() => {
          if (item.href) handleNavigate(item.href)
        }}
      >
        <span className='mb-drawer__link-icon'>{item.icon}</span>
        <span className='mb-drawer__link-text'>{item.label}</span>
      </MotionEl.button>
      {item.children && (
        <div className='mb-drawer__nested-links'>
          {item.children.map((child, i) => renderLink(child, `${key}-child-${String(i)}`, true))}
        </div>
      )}
      {item.dividerAfter && <div className='mb-drawer__divider' />}
    </div>
  )

  return (
    <>
      {/* Overlay */}
      <div
        data-testid='mbsidebar-drawer-open'
        className={cn('sidebar-drawer-overlay', isOpen && 'sidebar-drawer-overlay--open')}
        onClick={() => {
          setOpen(false)
        }}
        aria-hidden='true'
      />

      {/* Drawer */}
      <div
        data-testid='mbsidebar-drawer-dialog'
        ref={drawerRef}
        className={cn('sidebar-drawer', isOpen && 'sidebar-drawer--open')}
        role='dialog'
        aria-modal={true}
        aria-label='Menu'
        aria-hidden={!isOpen}
      >
        <div className='mb-drawer__content'>
          {/* 1. Logo */}
          <div className='mb-drawer__logo-wrap'>
            <MotionEl.button
              data-testid='mbsidebar-drawer-navigate-2'
              type='button'
              className='mb-drawer__logo-btn'
              onClick={() => {
                handleNavigate('/')
              }}
              aria-label='Go to home'
            >
              <img src={brand.logo} alt={brand.label} className='mb-drawer__logo-img' />
            </MotionEl.button>
          </div>

          {/* 2. Balance Info — GradientBorderBox with two columns */}
          <div className='mb-drawer__widgets'>
            <div className='mb-drawer__balance-card'>
              <div className='mb-drawer__balance-card-inner'>
                <div className='mb-drawer__balance-row'>
                  {/* GC column */}
                  <div className='mb-drawer__balance-col'>
                    <div className='mb-drawer__balance-item'>
                      <img
                        src='/assets/images/megabonanza/menu/gc_coin.webp'
                        alt='GC'
                        className='mb-drawer__coin-icon'
                      />
                      <span className='mb-drawer__balance-amount mb-drawer__balance-amount--gc'>
                        {gc.toLocaleString()}
                      </span>
                    </div>
                    <button
                      data-testid='mbsidebar-drawer-navigate-3'
                      type='button'
                      className='mb-drawer__action-btn mb-drawer__action-btn--primary'
                      onClick={() => {
                        handleNavigate('/gold-coins')
                      }}
                    >
                      Get Coins
                    </button>
                  </div>

                  {/* SC column */}
                  <div className='mb-drawer__balance-col'>
                    <div className='mb-drawer__balance-item'>
                      <img
                        src='/assets/images/megabonanza/menu/sc_coin.svg'
                        alt='SC'
                        className='mb-drawer__coin-icon'
                      />
                      <span className='mb-drawer__balance-amount mb-drawer__balance-amount--sc'>
                        {sc.toLocaleString()}
                      </span>
                    </div>
                    <button
                      data-testid='mbsidebar-drawer-navigate-4'
                      type='button'
                      className='mb-drawer__action-btn mb-drawer__action-btn--secondary'
                      onClick={() => {
                        handleNavigate('/redeem')
                      }}
                    >
                      Redeem
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* LoyaltySidebarWidget — native DrawerMenuWidgets includes this.
                Close the drawer on tap so the Loyalty Lounge opens unobstructed. */}
            <MBLoyaltySidebarWidget
              data-testid='mbsidebar-loyalty-widget'
              onClick={() => {
                setOpen(false)
              }}
            />

            {/* Redesigned loyalty status widget (replaces the bare logo+bar
                original above it once the new direction is signed off). */}
            <MBLoyaltyWidgetStatus
              data-testid='mbsidebar-loyalty-widget-status'
              onClick={() => {
                setOpen(false)
              }}
            />

            {/* Refer a Friend sidebar widget */}
            <MBReferFriendSidebarWidget
              data-testid='mbsidebar-refer-friend-widget'
              onClick={() => {
                setOpen(false)
              }}
            />

            {/* Session facts live with account/balance context, not in the
                conversion lobby (user direction, 2026-06-11) */}
            <PlayPaceCard />
          </div>

          {/* 3. Menu Links */}
          <div className='mb-drawer__links-section'>
            {PRIMARY_LINKS.map((item, i) => renderLink(item, `primary-${String(i)}`))}
          </div>

          <div className='mb-drawer__divider' />

          <div className='mb-drawer__links-section'>
            {SECONDARY_LINKS.map((item, i) => renderLink(item, `secondary-${String(i)}`))}
          </div>

          <div className='mb-drawer__divider' />

          <div className='mb-drawer__links-section'>
            {ACCOUNT_LINKS.map((item, i) => renderLink(item, `account-${String(i)}`))}
            {renderLink(LOGOUT_LINK, 'logout')}
          </div>

          {/* 4. Social Links — native SocialLinks: Facebook, Instagram, X, TikTok */}
          <div className='mb-drawer__social-links'>
            {brand.socialLinks?.map((social) => (
              <MBDrawerSocialLink key={social.id} social={social} />
            ))}
          </div>

          {/* 5. Version */}
          <div className='mb-drawer__version'>v1.0.0</div>
        </div>
      </div>
    </>
  )
}

MBSidebarDrawer.displayName = 'MBSidebarDrawer'

export default MBSidebarDrawer
