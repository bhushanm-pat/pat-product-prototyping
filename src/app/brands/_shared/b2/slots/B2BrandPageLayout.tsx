import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'

import { B2BrandBottomBar } from './B2BrandBottomBar'
import type { B2BrandBottomNavItem } from './B2BrandChromeModel'
import { B2BrandHeader } from './B2BrandHeader'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'
import { B2BrandSidebarDrawer } from './B2BrandSidebarDrawer'

/** Props for the B2 brand page layout shell. */
export interface B2BrandPageLayoutProps extends BrandPageShellSlotProps {
  /** Brand-specific B2 layout configuration. */
  config: B2BrandLayoutConfig
  /** Hides the bottom chrome for full-screen pages. */
  hideBottomBar?: boolean
  /** Active bottom navigation item forwarded to the bottom bar. */
  activeBottomNav?: B2BrandBottomNavItem
}

/**
 * Renders the B2 brand page shell with header, content area, bottom bar, and drawer.
 *
 * @param props - Page layout props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @param props.children - Page content rendered inside the B2 content container.
 * @param props.title - Optional page title displayed in the header.
 * @param props.showBack - Controls whether the header back button is shown.
 * @param props.hideBottomBar - Hides bottom navigation when true.
 * @param props.activeBottomNav - Active bottom navigation item.
 * @returns B2 page layout chrome around the supplied page content.
 */
export function B2BrandPageLayout({
  config,
  children,
  title,
  showBack = true,
  hideBottomBar = false,
  activeBottomNav,
}: B2BrandPageLayoutProps) {
  return (
    <section id='root-layout' className='relative flex min-h-full flex-col'>
      <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card b2-brand-page'>
        <B2BrandHeader config={config} title={title} showBack={showBack} />
        <div className='main-container limited flex-1 b2-brand-page-layout__content'>{children}</div>
        {!hideBottomBar ? <B2BrandBottomBar config={config} active={activeBottomNav} /> : null}
      </main>
      <B2BrandSidebarDrawer config={config} />
    </section>
  )
}
