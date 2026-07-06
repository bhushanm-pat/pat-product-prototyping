import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { cn } from '@/app/utils/cn'

import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/** Header presentation modes supported by B2 brand chrome. */
export type B2BrandHeaderVariant = 'lobby' | 'page'

/** Props for the B2 brand header component. */
export interface B2BrandHeaderProps {
  /** Brand-specific B2 layout configuration. */
  config: B2BrandLayoutConfig
  /** Optional page title that replaces the logo link. */
  title?: string
  /** Controls whether the header back button is shown. */
  showBack?: boolean
  /** Header presentation variant for lobby and inner pages. */
  variant?: B2BrandHeaderVariant
}

/**
 * Renders the B2 brand app header with logo/title and optional back navigation.
 *
 * @param props - Header props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @param props.title - Optional page title displayed instead of the logo.
 * @param props.showBack - Optional override for showing the back button.
 * @param props.variant - Lobby or page header presentation.
 * @returns B2 brand app header chrome.
 */
export function B2BrandHeader({ config, title, showBack, variant = 'page' }: B2BrandHeaderProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const showBackButton = showBack ?? !!title

  return (
    <header
      data-testid={`${config.testIdPrefix}-app-bar`}
      className={cn('b2-brand-app-header', variant === 'lobby' && 'b2-brand-app-header--lobby')}
    >
      <div className='b2-brand-app-header__left'>
        {showBackButton ? (
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='b2-brand-app-header__back'
            aria-label='Go back'
            data-testid={`${config.testIdPrefix}-app-bar-back`}
            onClick={() => {
              void navigate(-1)
            }}
          >
            <ArrowLeft size={18} />
          </Button>
        ) : null}

        {title ? (
          <span className='b2-brand-app-header__title'>{title}</span>
        ) : (
          <Link to='/home' className='b2-brand-app-header__logo-link' data-testid={`${config.testIdPrefix}-logo-link`}>
            <img src={brand.logo} alt={brand.label} className='b2-brand-app-header__logo' />
          </Link>
        )}
      </div>
    </header>
  )
}
