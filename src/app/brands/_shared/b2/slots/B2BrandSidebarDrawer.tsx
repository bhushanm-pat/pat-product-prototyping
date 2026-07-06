import { useCallback } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { cn } from '@/app/utils/cn'

import { B2Icon } from './B2BrandIcons'
import type { B2BrandLayoutConfig, B2BrandNavLink } from './B2BrandLayoutData'

/** Props for the B2 brand sidebar drawer. */
export interface B2BrandSidebarDrawerProps {
  /** Brand-specific B2 layout configuration. */
  config: B2BrandLayoutConfig
}

interface B2BrandDrawerLinkProps {
  config: B2BrandLayoutConfig
  link: B2BrandNavLink
  onClose: () => void
}

interface B2BrandDrawerSectionProps {
  ariaLabel: string
  config: B2BrandLayoutConfig
  links: B2BrandNavLink[]
  onClose: () => void
  title?: string
}

function B2BrandDrawerLink({ config, link, onClose }: B2BrandDrawerLinkProps) {
  const content = (
    <>
      <span className='b2-brand-drawer__link-icon'>
        <B2Icon name={link.icon} size={17} />
      </span>
      <span>{link.label}</span>
      {link.badge ? <span className='b2-brand-drawer__badge'>{link.badge}</span> : null}
    </>
  )
  const commonProps = {
    className: 'b2-brand-drawer__link',
    onClick: onClose,
  }

  if (link.href.startsWith('http')) {
    return (
      <a
        key={link.id}
        href={link.href}
        target='_blank'
        rel='noopener noreferrer'
        data-testid={`${config.testIdPrefix}-drawer-link-${link.id}`}
        {...commonProps}
      >
        {content}
      </a>
    )
  }

  return (
    <Link key={link.id} to={link.href} data-testid={`${config.testIdPrefix}-drawer-link-${link.id}`} {...commonProps}>
      {content}
    </Link>
  )
}

function B2BrandDrawerSection({ ariaLabel, config, links, onClose, title }: B2BrandDrawerSectionProps) {
  return (
    <nav className='b2-brand-drawer__section' aria-label={ariaLabel}>
      {title ? <p className='b2-brand-drawer__section-title'>{title}</p> : null}
      {links.map((link) => (
        <B2BrandDrawerLink key={link.id} config={config} link={link} onClose={onClose} />
      ))}
    </nav>
  )
}

/**
 * Renders the B2 brand sidebar drawer and wallet summary.
 *
 * @param props - Drawer props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @returns B2 sidebar drawer with primary, game, and account links.
 */
export function B2BrandSidebarDrawer({ config }: B2BrandSidebarDrawerProps) {
  const brand = useBrand()
  const { isOpen, setOpen } = useSidebarState()
  const { gc, sc } = useWalletBalance()
  const gcIcon = brand.currencyIcons?.gc
  const scIcon = brand.currencyIcons?.sc
  const close = useCallback(() => {
    setOpen(false)
  }, [setOpen])

  return (
    <aside
      data-testid={`${config.testIdPrefix}-drawer`}
      className={cn('b2-brand-drawer', isOpen && 'b2-brand-drawer--open')}
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? true : undefined}
      aria-label={`${brand.label} menu`}
      aria-hidden={!isOpen}
    >
      <Button
        type='button'
        variant='ghost'
        className='b2-brand-drawer__backdrop'
        aria-label='Close menu'
        data-testid={`${config.testIdPrefix}-drawer-backdrop`}
        onClick={close}
      />
      <div className='b2-brand-drawer__panel'>
        <div className='b2-brand-drawer__header'>
          <img src={brand.logo} alt={brand.label} className='b2-brand-drawer__logo' />
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-drawer__close'
            aria-label='Close menu'
            data-testid={`${config.testIdPrefix}-drawer-close`}
            onClick={close}
          >
            <X size={18} />
          </Button>
        </div>

        <div className='b2-brand-drawer__wallet'>
          <span className='b2-brand-drawer__balance'>
            {gcIcon ? <img src={gcIcon} alt='' className='b2-brand-drawer__coin' /> : null}
            GC {gc.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
          <span className='b2-brand-drawer__balance'>
            {scIcon ? <img src={scIcon} alt='' className='b2-brand-drawer__coin' /> : null}
            SC {sc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <B2BrandDrawerSection
          ariaLabel={`${brand.label} primary links`}
          config={config}
          links={config.drawerPrimaryLinks}
          onClose={close}
        />
        <B2BrandDrawerSection
          ariaLabel={`${brand.label} game links`}
          config={config}
          links={config.drawerGameLinks}
          onClose={close}
          title='Games'
        />
        <B2BrandDrawerSection
          ariaLabel={`${brand.label} account links`}
          config={config}
          links={config.drawerPromoLinks}
          onClose={close}
          title='Account'
        />
        <p className='b2-brand-drawer__support'>{config.supportEmail}</p>
      </div>
    </aside>
  )
}
