/**
 * BottomNavigation Component
 *
 * A mobile bottom navigation bar matching the native PlayFame CustomTabBar.
 *
 * @see native/playfame-app/src/navigation/components/CustomTabBar/index.tsx
 */

import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface NavButtonItem {
  type?: 'button'
  icon: ReactNode
  label: string
  active?: boolean
  onClick?: () => void
  badge?: number
  ariaLabel?: string
}

export interface NavCTAItem {
  type: 'cta'
  label: string
  onClick?: () => void
  ariaLabel?: string
}

export interface NavBurgerItem {
  type: 'burger'
  label: string
  active?: boolean
  onClick?: () => void
  badge?: number
  ariaLabel?: string
}

export type BottomNavItem = NavButtonItem | NavCTAItem | NavBurgerItem

export interface BottomNavigationProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: BottomNavItem[]
  hidden?: boolean
}

/* -----------------------------------------------------------------------------
 * BottomNavigation Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Bottom Navigation mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BottomNavigation = ({
  ref,
  items,
  hidden = false,
  className,
  ...props
}: BottomNavigationProps & { ref?: React.RefObject<HTMLElement | null> }) => {
  if (hidden) {
    return null
  }

  return (
    <nav
      data-testid='bottom-navigation'
      ref={ref}
      role='navigation'
      aria-label='Main navigation'
      className={cn('bottom-nav', className)}
      {...props}
    >
      <div className='bottom-nav__inner'>
        {/* SVG Background - curved with center notch */}
        <svg
          xmlns='http://www.w3.org/2000/svg'
          fill='none'
          preserveAspectRatio='none'
          viewBox='0 0 414 66'
          className='bottom-nav__background'
          aria-hidden='true'
        >
          <g filter='url(#bottom-nav-shadow)'>
            <path
              style={sx({ fill: 'var(--color-base-5)' })}
              d='M0 38.213c0-11.045 8.953-20 19.999-20H130.5c5.813 0 12.411 0 19.227-3.144C155.179 12.553 160.804 10 166.809 10H245.251c8.009 0 15.451 4.76 23.164 6.913 5.561 1.553 11.7 1.3 16.585 1.3h109.032c11.045 0 19.968 8.955 19.968 20V66H0V38.213Z'
            />
            <path
              stroke='url(#bottom-nav-gradient)'
              d='M.5 38.213c0-10.77 8.73-19.5 19.499-19.5H130.53c5.8 0 12.491 0 19.406-3.19 5.469-2.524 10.996-5.023 16.873-5.023H245.251c3.909 0 7.702 1.162 11.515 2.616 1.109.423 2.223.872 3.342 1.324 2.699 1.088 5.426 2.188 8.173 2.955 4.968 1.387 10.386 1.354 14.921 1.326.617-.004 1.217-.008 1.798-.008H394.032c10.768 0 19.468 8.73 19.468 19.5V65.5H.5V38.213Z'
            />
          </g>
          <defs>
            <linearGradient
              id='bottom-nav-gradient'
              x1='143'
              x2='253.526'
              y1='10'
              y2='104.693'
              gradientUnits='userSpaceOnUse'
            >
              <stop style={sx({ stopColor: 'var(--color-base-30)' })} />
              <stop offset='1' style={sx({ stopColor: 'var(--color-base-20)' })} />
            </linearGradient>
            <filter
              id='bottom-nav-shadow'
              width='442'
              height='84'
              x='-14'
              y='0'
              colorInterpolationFilters='sRGB'
              filterUnits='userSpaceOnUse'
            >
              <feFlood floodOpacity='0' result='BackgroundImageFix' />
              <feColorMatrix in='SourceAlpha' result='hardAlpha' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0' />
              <feOffset dy='4' />
              <feGaussianBlur stdDeviation='7' />
              <feComposite in2='hardAlpha' operator='out' />
              <feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0' />
              <feBlend in2='BackgroundImageFix' result='effect1_dropShadow' />
              <feBlend in='SourceGraphic' in2='effect1_dropShadow' result='shape' />
            </filter>
          </defs>
        </svg>

        {/* Navigation Buttons */}
        <div className='bottom-nav__buttons'>
          {items.map((item, index) => {
            if (item.type === 'cta') {
              return (
                <div key={`cta-${String(index)}`} className='bottom-nav__cta-spacer'>
                  {/* CTA button is rendered separately below */}
                </div>
              )
            }

            if (item.type === 'burger') {
              return (
                <MotionEl.button
                  data-testid='bottom-nav-burger'
                  key={`burger-${String(index)}`}
                  type='button'
                  onClick={item.onClick}
                  aria-label={item.ariaLabel ?? `Open ${item.label}`}
                  aria-expanded={item.active}
                  className={cn('bottom-nav__button', item.active && 'bottom-nav__button--active')}
                >
                  <span className='bottom-nav__burger'>
                    {item.badge != null && item.badge > 0 && (
                      <span className='bottom-nav__badge'>{item.badge > 99 ? '99+' : item.badge}</span>
                    )}
                    <span className='bottom-nav__burger-bar' />
                    <span className='bottom-nav__burger-bar' />
                    <span className='bottom-nav__burger-bar' />
                  </span>
                  <span className='bottom-nav__label'>{item.label}</span>
                </MotionEl.button>
              )
            }

            // Regular button
            const btnItem = item
            return (
              <MotionEl.button
                data-testid='bottom-nav-tab'
                key={`btn-${String(index)}`}
                type='button'
                onClick={btnItem.onClick}
                aria-label={btnItem.ariaLabel ?? btnItem.label}
                aria-current={btnItem.active ? 'page' : undefined}
                className={cn('bottom-nav__button', btnItem.active && 'bottom-nav__button--active')}
              >
                <span className='bottom-nav__icon'>
                  {btnItem.icon}
                  {btnItem.badge != null && btnItem.badge > 0 && (
                    <span className='bottom-nav__badge'>{btnItem.badge > 99 ? '99+' : btnItem.badge}</span>
                  )}
                </span>
                <span className='bottom-nav__label'>{btnItem.label}</span>
              </MotionEl.button>
            )
          })}
        </div>
      </div>

      {/* Floating CTA Button (Get Coins) */}
      {items.some((item) => item.type === 'cta') && (
        <div className='bottom-nav__cta-container'>
          {items
            .filter((item): item is NavCTAItem => item.type === 'cta')
            .map((item, index) => (
              <MotionEl.button
                data-testid='bottom-nav-cta'
                key={`cta-btn-${String(index)}`}
                type='button'
                onClick={item.onClick}
                aria-label={item.ariaLabel ?? item.label}
                className='bottom-nav__cta-button'
              >
                {item.label}
              </MotionEl.button>
            ))}
        </div>
      )}
    </nav>
  )
}

BottomNavigation.displayName = 'BottomNavigation'

export default BottomNavigation
