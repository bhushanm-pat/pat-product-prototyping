/**
 * Navigation Component
 *
 * A mobile bottom navigation component matching native PlayFame design.
 * Features:
 * - 56px height (native mobileMenuHeight)
 * - Icon + label navigation items
 * - Active state highlighting
 * - Decorative curved background
 *
 * Native PlayFame navigation characteristics:
 * - Height: 56px
 * - 4-5 navigation items
 * - Active item has different icon color
 * - Curved top with center notch for CTA
 *
 * @example
 * ```tsx
 * <Navigation
 *   items={[
 *     { icon: <HomeIcon />, label: 'Lobby', active: true, onClick: () => {} },
 *     { icon: <GiftIcon />, label: 'Promotions', onClick: () => {} },
 *   ]}
 *   centerAction={<Button>Get Coins</Button>}
 * />
 * ```
 */

import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { m as MotionEl } from 'motion/react'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface NavigationItem {
  /** Icon element */
  icon: ReactNode
  /** Label text */
  label: string
  /** Whether this item is active */
  active?: boolean
  /** Click handler */
  onClick?: () => void
  /** Badge count (optional) */
  badge?: number
  /** Accessible label override */
  ariaLabel?: string
}

export interface NavigationProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Navigation items */
  items: NavigationItem[]
  /** Center action button (e.g., "Get Coins") */
  centerAction?: ReactNode
  /** Show curved background */
  showBackground?: boolean
}

/* -----------------------------------------------------------------------------
 * Navigation Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Navigation mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Navigation = ({
  ref,
  items,
  centerAction,
  showBackground = true,
  className,
  ...props
}: NavigationProps & { ref?: React.RefObject<HTMLElement | null> }) => {
  // Split items for left and right sides if there's a center action
  const leftItems = centerAction != null ? items.slice(0, Math.ceil(items.length / 2)) : items
  const rightItems = centerAction != null ? items.slice(Math.ceil(items.length / 2)) : []

  return (
    <nav
      data-testid='navigation'
      ref={ref}
      role='navigation'
      aria-label='Main navigation'
      className={cn(
        // Height: 56px = h-14
        'h-14',
        // Full width
        'w-full',
        // Flex layout
        'flex items-center justify-around',
        // Background
        showBackground ? 'bg-surface-base' : 'bg-transparent',
        // Position context for center action
        'relative',
        className,
      )}
      {...props}
    >
      {/* SVG Background (curved top) - matches native PlayFame */}
      {showBackground && (
        <svg
          data-testid='navigation-background-svg'
          xmlns='http://www.w3.org/2000/svg'
          fill='none'
          preserveAspectRatio='none'
          viewBox='0 0 414 66'
          className='absolute inset-0 w-full h-full -z-10'
          aria-hidden='true'
        >
          <g filter='url(#nav-shadow)'>
            <path
              className='fill-surface-base'
              d='M0 38.213c0-11.045 8.953-20 19.999-20H130.5c5.813 0 12.411 0 19.227-3.144C155.179 12.553 160.804 10 166.809 10H245.251c8.009 0 15.451 4.76 23.164 6.913 5.561 1.553 11.7 1.3 16.585 1.3h109.032c11.045 0 19.968 8.955 19.968 20V66H0V38.213Z'
            />
            <path
              stroke='url(#nav-gradient)'
              strokeWidth='1'
              d='M.5 38.213c0-10.77 8.73-19.5 19.499-19.5H130.53c5.8 0 12.491 0 19.406-3.19 5.469-2.524 10.996-5.023 16.873-5.023H245.251c3.909 0 7.702 1.162 11.515 2.616 1.109.423 2.223.872 3.342 1.324 2.699 1.088 5.426 2.188 8.173 2.955 4.968 1.387 10.386 1.354 14.921 1.326.617-.004 1.217-.008 1.798-.008H394.032c10.768 0 19.468 8.73 19.468 19.5V65.5H.5V38.213Z'
            />
          </g>
          <defs>
            <linearGradient id='nav-gradient' x1='143' x2='253.526' y1='10' y2='104.693' gradientUnits='userSpaceOnUse'>
              <stop className='stop-color-base-30' stopColor='var(--color-base-30)' />
              <stop offset='1' className='stop-color-base-20' stopColor='var(--color-base-20)' />
            </linearGradient>
            <filter
              id='nav-shadow'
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
      )}

      {/* Left navigation items */}
      {leftItems.map((item, index) => (
        <NavigationButton key={`left-${String(index)}`} item={item} />
      ))}

      {/* Center action spacer or button */}
      {centerAction != null ? (
        <div className='w-20 flex items-center justify-center'>
          <div className='absolute bottom-8 z-10'>{centerAction}</div>
        </div>
      ) : null}

      {/* Right navigation items */}
      {rightItems.map((item, index) => (
        <NavigationButton key={`right-${String(index)}`} item={item} />
      ))}
    </nav>
  )
}

Navigation.displayName = 'Navigation'

/* -----------------------------------------------------------------------------
 * NavigationButton Subcomponent
 * -------------------------------------------------------------------------- */

interface NavigationButtonProps {
  item: NavigationItem
}

const NavigationButton = ({ item }: NavigationButtonProps) => {
  return (
    <MotionEl.button
      data-testid='sidebar-toggle'
      type='button'
      onClick={item.onClick}
      aria-label={item.ariaLabel || item.label}
      aria-current={item.active ? 'page' : undefined}
      className={cn(
        // Base button styles
        'flex flex-col items-center justify-center',
        'gap-0.5 px-2 py-1',
        'bg-transparent border-none cursor-pointer',
        'transition-colors duration-150',
        // Text styling
        'text-[10px]',
        // Active/inactive colors
        item.active ? 'text-accent' : 'text-text-muted hover:text-text-primary',
      )}
    >
      {/* Icon with optional badge */}
      <span className='relative'>
        <span
          className={cn('flex items-center justify-center', 'w-6 h-6', item.active ? 'text-accent' : 'text-text-muted')}
        >
          {item.icon}
        </span>
        {item.badge !== undefined && item.badge > 0 && (
          <span className='absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-error text-white text-[10px] font-bold flex items-center justify-center'>
            {item.badge > 99 ? '99+' : item.badge}
          </span>
        )}
      </span>

      {/* Label */}
      <span className='truncate max-w-full'>{item.label}</span>
    </MotionEl.button>
  )
}

export default Navigation
