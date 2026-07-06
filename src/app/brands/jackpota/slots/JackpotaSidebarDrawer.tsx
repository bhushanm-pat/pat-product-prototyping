import { X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { cn } from '@/app/utils/cn'

import {
  DRAWER_ACCOUNT_LINKS,
  DRAWER_PROMO_LINKS,
  DRAWER_PRIMARY_LINKS,
  DRAWER_SOCIAL_CASINO_LINKS,
  JACKPOTA_GC_ICON,
  JACKPOTA_MENU_ARROW_ICON,
  JACKPOTA_REWARD_ARROW_ICON,
  JACKPOTA_REWARD_ICON,
  JACKPOTA_SC_ICON,
  JACKPOTA_SOCIAL_CASINO_ICON,
  type JackpotaDrawerLink,
} from './JackpotaLayoutData'
import { JackpotaRewardDrawer } from './JackpotaRewardDrawer'

interface JackpotaSidebarDrawerProps {
  reserveBottomBar?: boolean
}

/**
 * Renders the Jackpota Sidebar Drawer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaSidebarDrawer({ reserveBottomBar = true }: JackpotaSidebarDrawerProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const [rewardsOpen, setRewardsOpen] = useState(false)
  const { gc, sc } = useWalletBalance()
  const { isOpen, setOpen } = useSidebarState()
  const gcIcon = brand.currencyIcons?.gc ?? JACKPOTA_GC_ICON
  const scIcon = brand.currencyIcons?.sc ?? JACKPOTA_SC_ICON

  const handleNavigate = (href: string) => {
    setOpen(false)
    void navigate(href)
  }

  const handleRewardsOpen = () => {
    setOpen(false)
    setRewardsOpen(true)
  }

  const renderDrawerLinkContent = (link: JackpotaDrawerLink) => (
    <>
      <img src={link.icon} alt='' className='jackpota-drawer__link-icon' />
      <span className='jackpota-drawer__link-label'>{link.label}</span>
      {link.badge && <span className='jackpota-drawer__link-badge'>{link.badge}</span>}
    </>
  )

  const renderDrawerLink = (link: JackpotaDrawerLink, testId: string) => {
    if (link.href?.startsWith('http')) {
      return (
        <a
          key={link.label}
          data-testid={testId}
          href={link.href}
          target='_blank'
          rel='noopener noreferrer'
          className='jackpota-drawer__link'
          onClick={() => {
            setOpen(false)
          }}
        >
          <span>{renderDrawerLinkContent(link)}</span>
        </a>
      )
    }

    return (
      <Button
        key={link.label}
        data-testid={testId}
        type='button'
        variant='ghost'
        size='xs'
        className='jackpota-drawer__link'
        disabled={!link.href}
        onClick={() => {
          if (link.href) {
            handleNavigate(link.href)
          }
        }}
      >
        {renderDrawerLinkContent(link)}
      </Button>
    )
  }

  return (
    <>
      <Button
        data-testid='jackpota-drawer-backdrop'
        type='button'
        variant='ghost'
        size='xs'
        className={cn(
          'jackpota-drawer__backdrop',
          !reserveBottomBar && 'jackpota-drawer__backdrop--no-bottom-bar',
          isOpen && 'jackpota-drawer__backdrop--open',
        )}
        aria-label='Close menu'
        tabIndex={isOpen ? 0 : -1}
        onClick={() => {
          setOpen(false)
        }}
      />
      <aside
        data-testid='jackpota-sidebar-drawer'
        className={cn(
          'jackpota-drawer',
          !reserveBottomBar && 'jackpota-drawer--no-bottom-bar',
          isOpen && 'jackpota-drawer--open',
        )}
        role='dialog'
        aria-modal={true}
        aria-label='Jackpota menu'
        aria-hidden={!isOpen}
      >
        <div className='jackpota-drawer__header'>
          <img src={brand.logo} alt={brand.label} className='jackpota-drawer__logo' />
          <Button
            data-testid='jackpota-drawer-close'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-drawer__close'
            aria-label='Close menu'
            onClick={() => {
              setOpen(false)
            }}
          >
            <X size={20} />
          </Button>
        </div>

        <div className='jackpota-drawer__wallet'>
          <span className='jackpota-drawer__wallet-row'>
            <img data-testid='jackpota-drawer-gc-icon' src={gcIcon} alt='GC' className='jackpota-drawer__wallet-icon' />
            <span className='jackpota-drawer__wallet-label'>GC</span>
            <span className='jackpota-drawer__wallet-amount'>
              {gc.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </span>
          <span className='jackpota-drawer__wallet-row'>
            <img data-testid='jackpota-drawer-sc-icon' src={scIcon} alt='SC' className='jackpota-drawer__wallet-icon' />
            <span className='jackpota-drawer__wallet-label'>SC</span>
            <span className='jackpota-drawer__wallet-amount'>
              {sc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </span>
        </div>

        <div className='jackpota-drawer__shop-actions'>
          <Button
            data-testid='jackpota-drawer-get-coins'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-drawer__shop-link'
            onClick={() => {
              handleNavigate('/gold-coins')
            }}
          >
            <span>Get Coins</span>
          </Button>
          <Button
            data-testid='jackpota-drawer-redeem'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-drawer__redeem-link'
            onClick={() => {
              handleNavigate('/redeem')
            }}
          >
            <span>Redeem</span>
          </Button>
        </div>

        <Button
          data-testid='jackpota-rewards-button'
          type='button'
          variant='ghost'
          size='xs'
          className='jackpota-rewards-button'
          onClick={handleRewardsOpen}
        >
          <span className='jackpota-rewards-button__label'>
            <img
              data-testid='jackpota-rewards-button-icon'
              src={JACKPOTA_REWARD_ICON}
              alt=''
              className='jackpota-rewards-button__icon'
            />
            <span>My Rewards</span>
          </span>
          <span className='jackpota-rewards-button__meta'>
            <span data-testid='jackpota-rewards-button-count' className='jackpota-rewards-button__count'>
              2
            </span>
            <img src={JACKPOTA_REWARD_ARROW_ICON} alt='' className='jackpota-rewards-button__arrow' />
          </span>
        </Button>

        <nav className='jackpota-drawer__nav' aria-label='Jackpota menu'>
          {DRAWER_PRIMARY_LINKS.map((link) => renderDrawerLink(link, 'jackpota-drawer-primary-link'))}
        </nav>

        <div className='jackpota-drawer__accordion'>
          <div className='jackpota-drawer__accordion-title'>
            <span className='jackpota-drawer__accordion-left'>
              <img src={JACKPOTA_SOCIAL_CASINO_ICON} alt='' className='jackpota-drawer__link-icon' />
              <span>Social Casino</span>
            </span>
            <img src={JACKPOTA_MENU_ARROW_ICON} alt='' className='jackpota-drawer__accordion-arrow' />
          </div>
          <nav className='jackpota-drawer__nav jackpota-drawer__nav--nested' aria-label='Social Casino'>
            {DRAWER_SOCIAL_CASINO_LINKS.map((link) => renderDrawerLink(link, 'jackpota-drawer-casino-link'))}
          </nav>
        </div>

        <nav className='jackpota-drawer__nav jackpota-drawer__nav--secondary' aria-label='Promotions menu'>
          {DRAWER_PROMO_LINKS.map((link) => renderDrawerLink(link, 'jackpota-drawer-promo-link'))}
        </nav>

        <nav className='jackpota-drawer__nav jackpota-drawer__nav--secondary' aria-label='Account menu'>
          {DRAWER_ACCOUNT_LINKS.map((link) => renderDrawerLink(link, 'jackpota-drawer-account-link'))}
        </nav>
      </aside>
      <JackpotaRewardDrawer
        isOpen={rewardsOpen}
        onClose={() => {
          setRewardsOpen(false)
        }}
      />
    </>
  )
}

export default JackpotaSidebarDrawer
