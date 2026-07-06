/**
 * MBPageLayout — Page layout wrapper for MegaBonanza brand
 *
 * Provides MB-specific chrome (header, bottom tab bar, sidebar) for non-lobby pages.
 * Used by ShopPage, ProfilePage, etc. when brand is megabonanza.
 *
 * @see native/megabonanza/src/components/Screen/ — Screen wrapper with AppHeader
 * @see native/megabonanza/src/navigation/components/TabBar/ — Bottom tab bar
 * @see native/megabonanza/src/navigation/components/DrawerMenu/ — Sidebar drawer
 */

import { type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrand } from '@/app/brands'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useInboxActions, useUnreadCount } from '@/app/stores/features/useInboxStore'
import { MBHeader } from './MBHeader'
import { MBBottomBar } from './MBBottomBar'
import { MBSidebarDrawer } from './MBSidebarDrawer'

interface MBPageLayoutProps {
  /** Page content */
  children: ReactNode
  /** Page title displayed in header (replaces logo) */
  title?: string
  /** Show back button in header */
  showBack?: boolean
  /** Hide bottom bar (e.g. on game page) */
  hideBottomBar?: boolean
}

/**
 * Renders the MBPage Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBPageLayout({ children, title, showBack, hideBottomBar = false }: MBPageLayoutProps) {
  const navigate = useNavigate()
  const brand = useBrand()
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()
  const { openInbox } = useInboxActions()
  const unreadCount = useUnreadCount()

  const handleGetCoins = () => {
    void navigate('/gold-coins')
  }

  const handleNotifications = () => {
    openInbox()
  }

  const handleSearch = () => {
    void navigate('/search')
  }

  return (
    <>
      <section id='root-layout' className='relative flex min-h-full flex-col'>
        <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card'>
          <MBHeader scrolled title={title} showBack={showBack} />

          <div className='main-container limited flex-1'>{children}</div>

          {!hideBottomBar && (
            <MBBottomBar
              ctaLabel={brand.ctaLabel ?? 'Get Coins'}
              onGetCoins={handleGetCoins}
              onNotifications={handleNotifications}
              onSearch={handleSearch}
              onMenu={toggleSidebar}
              menuOpen={isSidebarOpen}
              notificationBadge={unreadCount}
            />
          )}
        </main>

        <MBSidebarDrawer />
      </section>
    </>
  )
}

export default MBPageLayout
