/**
 * Header Component
 *
 * Mobile-only header: logo + search + wallet balances
 * Or title-only header for settings/profile pages
 *
 * When Creator Mode is enabled, shows the Creator Bar instead of regular elements.
 *
 * Based on native implementation:
 * - native/playfame-app/src/components/Header/index.tsx
 */

import { ChevronLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { WalletWidget } from './WalletWidget'
import { CreatorBar } from './CreatorBar'
import { useCreatorMode } from '@/app/stores/features/useCreatorStore'
import { useBrand } from '@/app/brands'
import { useIsFeatureAvailable } from '@/app/brands'
import { ReactNode } from 'react'
import { m as MotionEl } from 'motion/react'

interface HeaderProps {
  scrolled?: boolean
  /** If provided, shows title instead of logo (for settings/profile pages) */
  title?: string
  /** Show back button when title is displayed */
  showBack?: boolean
  /** Optional element to display on the right side (replaces spacer) */
  rightElement?: ReactNode
}

/**
 * Renders the Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function Header({ scrolled = false, title, showBack = true, rightElement }: HeaderProps) {
  const navigate = useNavigate()
  const isCreatorMode = useCreatorMode()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')
  const brand = useBrand()

  const handleBack = () => {
    void navigate(-1)
  }

  // Title header variant (for settings/profile pages)
  if (title) {
    return (
      <header data-testid='app-bar' className={`header ${scrolled ? 'header--solid' : ''}`}>
        <div className='header__wrapper'>
          <div className='header__mobile header__mobile--title'>
            {showBack && (
              <MotionEl.button
                data-testid='header-back'
                type='button'
                className='header__back-btn'
                aria-label='Go back'
                onClick={handleBack}
              >
                <ChevronLeft size={24} />
              </MotionEl.button>
            )}
            <h1 className='header__title'>{title}</h1>
            {rightElement != null ? (
              <div className='header__right-element'>{rightElement}</div>
            ) : (
              <div className='header__spacer' />
            )}
          </div>
        </div>
      </header>
    )
  }

  // Creator Mode: Show Creator Bar instead of regular header content
  if (hasCreators && isCreatorMode) {
    return (
      <header data-testid='app-bar' className={`header header--creator ${scrolled ? 'header--solid' : ''}`}>
        <CreatorBar />
      </header>
    )
  }

  // Default header with logo
  return (
    <header data-testid='app-bar' className={`header ${scrolled ? 'header--solid' : ''}`}>
      <div className='header__wrapper'>
        <div className='header__mobile'>
          <div className='header__logo-col'>
            <Link data-testid='logo-link' to='/' className='header__logo-link'>
              <img alt={brand.label} className='header__logo' src={brand.logo} />
            </Link>
          </div>
          <div className='header__right-col'>
            <MotionEl.button
              type='button'
              className='header__search-btn'
              aria-label='Search'
              data-testid='search-button'
            >
              <img width='28' height='28' alt='Search' src='/assets/images/icons/search.svg' />
            </MotionEl.button>
            <WalletWidget />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
