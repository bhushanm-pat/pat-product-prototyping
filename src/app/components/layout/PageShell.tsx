/**
 * PageShell Component
 *
 * A layout wrapper providing the mobile viewport container matching native PlayFame.
 * Features:
 * - Max-width 414px centered
 * - Slots for Header and Navigation
 * - Dark background
 * - Full height with scroll management
 *
 * Native PlayFame mobile layout characteristics:
 * - Max-width: 414px (container-md)
 * - Background: surface-base
 * - Min-height: 100vh
 * - Shadow on container edges
 *
 * @example
 * ```tsx
 * <PageShell header={<Header />} navigation={<Navigation />}>
 *   <main>Page content here</main>
 * </PageShell>
 * ```
 */

import { cn } from '@/app/utils/cn'
import { type HTMLAttributes, type ReactNode } from 'react'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface PageShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Header component slot (fixed at top) */
  header?: ReactNode
  /** Navigation component slot (fixed at bottom) */
  navigation?: ReactNode
  /** Main content */
  children: ReactNode
  /** Show shadow on container edges */
  showShadow?: boolean
  /** Additional padding at top for header height */
  headerOffset?: boolean
  /** Additional padding at bottom for navigation height */
  navOffset?: boolean
}

/* -----------------------------------------------------------------------------
 * PageShell Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Page Shell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PageShell = ({
  ref,
  header,
  navigation,
  children,
  showShadow = true,
  headerOffset = true,
  navOffset = true,
  className,
  ...props
}: PageShellProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  return (
    <div
      ref={ref}
      className={cn(
        // Container centering
        'relative mx-auto w-full',

        // Min height to fill container (not viewport - we're inside AppContainer)
        'min-h-full',
        // Background
        'bg-surface-base',
        // Flex column layout
        'flex flex-col',
        // Shadow on edges
        showShadow && 'shadow-card',
        className,
      )}
      {...props}
    >
      {/* Header slot (sticky top) */}
      {Boolean(header) && (
        <div className='sticky top-0 w-full' style={{ zIndex: 100 }}>
          {header}
        </div>
      )}

      {/* Main content area */}
      <div
        className={cn(
          'flex-1 flex flex-col',
          // Padding to prevent content from being hidden behind fixed elements
          headerOffset && header != null && 'pt-0', // Header is sticky, not fixed
          navOffset && navigation != null && 'pb-14', // 56px = 3.5rem = pb-14
        )}
      >
        {children}
      </div>

      {/* Navigation slot (sticky bottom) */}
      {Boolean(navigation) && (
        <div className='sticky bottom-0 w-full' style={{ zIndex: 100 }}>
          {navigation}
        </div>
      )}
    </div>
  )
}

PageShell.displayName = 'PageShell'

export default PageShell
