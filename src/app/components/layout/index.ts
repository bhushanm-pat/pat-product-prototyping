/**
 * Layout Components
 *
 * Barrel export for all layout components.
 * These components provide the page structure matching native PlayFame.
 *
 * @example
 * ```tsx
 * import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
 * import { Header } from '@/app/components/layout/Header'
 * import { PageShell } from '@/app/components/layout/PageShell'
 * import { WalletWidget } from '@/app/components/layout/WalletWidget'
 * ```
 */

export { LAYOUT_CONSTANTS } from './layoutConstants'
export { PageShell, default as PageShellDefault } from './PageShell'
export type { PageShellProps } from './PageShell'

// Note: Header is excluded from barrel to allow code-splitting in the variant system.
// Import directly from '@/app/components/layout/Header' if needed.

export { CreatorBar, default as CreatorBarDefault } from './CreatorBar'

export { WalletWidget, default as WalletWidgetDefault } from './WalletWidget'

export { BottomNavigation, default as BottomNavigationDefault } from './BottomNavigation'
export type { BottomNavigationProps, BottomNavItem, NavButtonItem, NavCTAItem, NavBurgerItem } from './BottomNavigation'

// Note: Navigation is deprecated. Import directly from './Navigation' if needed for legacy code.
// It's excluded from barrel to allow code-splitting in the variant system.

export { AppContainer } from './AppContainer'

export { Footer, default as FooterDefault } from './Footer'

export { SidebarDrawer, default as SidebarDrawerDefault } from './SidebarDrawer'
export type { SidebarDrawerProps, MenuLinkItem } from './SidebarDrawer'

export { FollowingSwimlane, default as FollowingSwimlaneDefault } from './FollowingSwimlane'

export { BalanceBlock, default as BalanceBlockDefault } from './BalanceBlock'
export type { BalanceBlockProps } from './BalanceBlock'

export { MBPageLayout } from './megabonanza/MBPageLayout'
export { MBHeader } from './megabonanza/MBHeader'
export { MBBottomBar } from './megabonanza/MBBottomBar'
export type { MBBottomBarProps } from './megabonanza/MBBottomBar'
export { MBSidebarDrawer } from './megabonanza/MBSidebarDrawer'
