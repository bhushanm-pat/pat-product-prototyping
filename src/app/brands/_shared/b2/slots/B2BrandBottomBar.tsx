import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { cn } from '@/app/utils/cn'

import { useB2ChromeActions } from './B2BrandChromeActions'
import type { B2BrandBottomNavItem } from './B2BrandChromeModel'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/** Props for the B2 brand bottom wallet and action bar. */
export interface B2BrandBottomBarProps {
  /** Brand-specific B2 layout configuration. */
  config: B2BrandLayoutConfig
  /** Active bottom navigation item used to style chrome state. */
  active?: B2BrandBottomNavItem
}

/**
 * Renders the B2 brand bottom wallet and action bar.
 *
 * @param props - Bottom bar props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @param props.active - Active bottom navigation item.
 * @returns B2 bottom chrome with wallet, coin, inbox, search, and menu actions.
 */
export function B2BrandBottomBar({ config, active = 'home' }: B2BrandBottomBarProps) {
  const brand = useBrand()
  const { isOpen: menuOpen, toggle: toggleMenu } = useSidebarState()
  const { gc, sc } = useWalletBalance()
  const { handleGetCoins, handleNotifications, handleSearch } = useB2ChromeActions()
  const gcIcon = brand.currencyIcons?.gc
  const scIcon = brand.currencyIcons?.sc

  return (
    <nav
      data-testid={`${config.testIdPrefix}-bottom-bar`}
      className='b2-brand-bottom-bar'
      aria-label='Bottom navigation'
    >
      <div className='b2-brand-bottom-bar__cash-shop' data-testid={`${config.testIdPrefix}-bottom-cash-shop`}>
        <div className='b2-brand-bottom-bar__wallet'>
          <span className='b2-brand-bottom-bar__balance'>
            {gcIcon ? <img src={gcIcon} alt='' className='b2-brand-bottom-bar__coin' /> : null}
            <span>GC {gc.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </span>
          <span className='b2-brand-bottom-bar__balance'>
            {scIcon ? <img src={scIcon} alt='' className='b2-brand-bottom-bar__coin' /> : null}
            <span>SC {sc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </span>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className='b2-brand-bottom-bar__cta'
          data-testid={`${config.testIdPrefix}-bottom-get-coins`}
          onClick={handleGetCoins}
        >
          {brand.ctaLabel ?? 'Get Coins'}
        </Button>
      </div>

      <div className='b2-brand-bottom-bar__actions'>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className={cn('b2-brand-bottom-bar__nav-btn', active === 'search' && 'b2-brand-bottom-bar__nav-btn--active')}
          aria-label='Search'
          data-testid={`${config.testIdPrefix}-bottom-search`}
          onClick={handleSearch}
        >
          <img src={config.bottomActionIcons.search} alt='' className='b2-brand-bottom-bar__icon-img' />
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className='b2-brand-bottom-bar__nav-btn'
          aria-label='Notifications'
          data-testid={`${config.testIdPrefix}-bottom-notifications`}
          onClick={handleNotifications}
        >
          <img src={config.bottomActionIcons.notifications} alt='' className='b2-brand-bottom-bar__icon-img' />
          {config.bottomActionBadges.notifications ? (
            <span className='b2-brand-bottom-bar__badge'>{config.bottomActionBadges.notifications}</span>
          ) : null}
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className={cn(
            'b2-brand-bottom-bar__nav-btn',
            'b2-brand-bottom-bar__nav-btn--menu',
            menuOpen && 'b2-brand-bottom-bar__nav-btn--active',
          )}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          data-testid={`${config.testIdPrefix}-bottom-menu`}
          onClick={toggleMenu}
        >
          <img src={config.bottomActionIcons.menu} alt='' className='b2-brand-bottom-bar__icon-img' />
          {config.bottomActionBadges.menu ? (
            <span className='b2-brand-bottom-bar__badge'>{config.bottomActionBadges.menu}</span>
          ) : null}
        </Button>
      </div>
    </nav>
  )
}
