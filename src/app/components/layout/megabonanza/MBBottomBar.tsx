/**
 * MBBottomBar — MegaBonanza web-style bottom bar
 *
 * Production megabonanza.com mobile bottom bar:
 *   GC balance | SC balance | "Get Coins" CTA | notification bell | search | menu hamburger
 *
 * NOT the native tab bar (Lobby/Inbox/CTA/Search/Menu).
 * The web frontend renders balances + controls as a sticky bottom bar.
 *
 * @see frontend/b2-megabonanza-ui/src/containers/Layouts/Layout/Header/components/HeaderScratchful/
 * @see Production megabonanza.com mobile logged-in view
 */

import { type HTMLAttributes } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/app/utils/cn'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'

export interface MBBottomBarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Handler for "Get Coins" CTA */
  onGetCoins?: () => void
  /** Handler for notification bell */
  onNotifications?: () => void
  /** Handler for search icon */
  onSearch?: () => void
  /** Handler for menu hamburger */
  onMenu?: () => void
  /** Whether menu is currently open */
  menuOpen?: boolean
  /** CTA button label */
  ctaLabel?: string
  /** Notification badge count */
  notificationBadge?: number
  /** Menu badge count */
  menuBadge?: number
  /** Hide the bar */
  hidden?: boolean
}

/**
 * MegaBonanza production web bottom bar.
 * Shows balances, Get Coins CTA, and icon buttons (notification, search, menu).
 */
export function MBBottomBar({
  onGetCoins,
  onNotifications,
  onSearch,
  onMenu,
  menuOpen = false,
  ctaLabel = 'Get Coins',
  notificationBadge,
  menuBadge,
  hidden = false,
  className,
  ...props
}: MBBottomBarProps) {
  const { gc, sc } = useWalletBalance()
  // The dot signals an unclaimed daily login reward (opened from the shop's
  // daily reward entry → MegaBonanza daily-login view).
  const { canClaim: dailyRewardAvailable } = useDailyBonusData()

  if (hidden) return null

  return (
    <nav
      data-testid='mbbottom-bar-navigation'
      role='navigation'
      aria-label='Bottom bar'
      className={cn('mb-bottom-bar', className)}
      {...props}
    >
      {/* Balances — GC + SC stacked */}
      <div className='mb-bottom-bar__balances'>
        <span className='mb-bottom-bar__balance'>
          <img src='/assets/images/megabonanza/menu/gc_coin.webp' alt='GC' className='mb-bottom-bar__coin-icon' />
          <span className='mb-bottom-bar__currency-label'>GC</span>{' '}
          {gc.toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </span>
        <span className='mb-bottom-bar__balance'>
          <img src='/assets/images/megabonanza/menu/sc_coin.svg' alt='SC' className='mb-bottom-bar__coin-icon' />
          <span className='mb-bottom-bar__currency-label'>SC</span>{' '}
          {sc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Get Coins CTA — dot signals an unclaimed free daily reward in the shop */}
      <button
        data-testid='mbbottom-bar-get-coins'
        type='button'
        className='mb-bottom-bar__cta'
        onClick={onGetCoins}
        aria-label={dailyRewardAvailable ? `${ctaLabel} — free daily reward available` : ctaLabel}
      >
        {ctaLabel}
        {dailyRewardAvailable && <span className='mb-bottom-bar__cta-dot' aria-hidden='true' />}
      </button>

      {/* Notification bell */}
      <button
        data-testid='mbbottom-bar-notifications'
        type='button'
        className='mb-bottom-bar__icon-btn'
        onClick={onNotifications}
        aria-label='Notifications'
      >
        <img
          src='/assets/images/megabonanza/menu/notification_bell.svg'
          alt=''
          className='mb-bottom-bar__action-icon'
        />
        {notificationBadge != null && notificationBadge > 0 && (
          <span className='mb-bottom-bar__badge'>{notificationBadge > 99 ? '99+' : notificationBadge}</span>
        )}
      </button>

      {/* Search */}
      <button
        data-testid='mbbottom-bar-search'
        type='button'
        className='mb-bottom-bar__icon-btn'
        onClick={onSearch}
        aria-label='Search'
      >
        <img src='/assets/images/megabonanza/menu/search.svg' alt='' className='mb-bottom-bar__action-icon' />
      </button>

      {/* Menu hamburger / X */}
      <button
        data-testid='mbbottom-bar-menu'
        type='button'
        className='mb-bottom-bar__icon-btn'
        onClick={onMenu}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? (
          <X size={20} />
        ) : (
          <img src='/assets/images/megabonanza/menu/menu.svg' alt='' className='mb-bottom-bar__action-icon' />
        )}
        {!menuOpen && menuBadge != null && menuBadge > 0 && (
          <span className='mb-bottom-bar__badge'>{menuBadge > 99 ? '99+' : menuBadge}</span>
        )}
      </button>
    </nav>
  )
}

MBBottomBar.displayName = 'MBBottomBar'

export default MBBottomBar
