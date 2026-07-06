import { CategoryNavigation } from '@/app/components/category-nav'
import { FeatureSwimlane } from '@/app/components/feature-swimlane'
import { BottomNavigation, type BottomNavItem } from '@/app/components/layout/BottomNavigation'
import { Footer } from '@/app/components/layout/Footer'
import { Header } from '@/app/components/layout/Header'
import { SidebarDrawer } from '@/app/components/layout/SidebarDrawer'
import { getLobbyCategories, getLobbyCategoryRoute } from '@/app/data/getLobbyGames'
import { useScrollThreshold } from '@/app/hooks/useScrollThreshold'
import { useScrollContainer } from '@/app/providers'
import { useDialogActions, useSidebarState } from '@/app/stores/core/useUIStore'
import { useInboxActions, useUnreadCount } from '@/app/stores/features/useInboxStore'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useIsFeatureAvailable } from '@/app/brands'
import { useBrand } from '@/app/brands'
import { CreatorsSwimlane } from './CreatorsSwimlane'
import { GameSwimlane } from './GameSwimlane'
import { JackpotBannersList } from './JackpotBannersList'
import { LoyaltySwimlane } from './LoyaltySwimlane'
import { ReferFriendBlock } from './ReferFriendBlock'
import { TournamentSwimlane } from './TournamentSwimlane'
import { TournamentDialog } from '@/app/components/dialogs/TournamentDialog'

/**
 * LobbyLayout
 *
 * Main lobby layout component. Feature icons are now dynamically rendered
 * from the offer registry via FeatureSwimlane using useIconSlots.
 *
 * The only static click handler remaining is for the Loyalty widget.
 */
export const LobbyLayout = () => {
  const scrollContainer = useScrollContainer()
  const scrolled = useScrollThreshold(scrollContainer)
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()
  const { openDialog } = useDialogActions()
  const { openInbox } = useInboxActions()
  const unreadCount = useUnreadCount()
  const navigate = useNavigate()
  const hasTournaments = useIsFeatureAvailable('tournament-swimlane')
  const hasLoyalty = useIsFeatureAvailable('loyalty-swimlane')
  const hasCreators = useIsFeatureAvailable('creators-swimlane')
  const hasLoyaltyFeatureSection = useIsFeatureAvailable('loyalty-feature-section')
  const brand = useBrand()
  const lobbyCategories = useMemo(() => getLobbyCategories('playfame'), [])

  // Tournament dialog state
  const [tournamentDialogCode, setTournamentDialogCode] = useState<string | null>(null)

  // Handler for static loyalty widget
  const handleLoyaltyClick = () => {
    openDialog('loyalty')
  }

  // Handler for notifications
  const handleNotificationsClick = useCallback(() => {
    openInbox()
  }, [openInbox])

  // Handler for Get Coins - navigate to shop
  const handleGetCoinsClick = useCallback(() => {
    void navigate('/shop')
  }, [navigate])

  // Handler for tournament dialog
  const handleOpenTournamentDialog = useCallback((code: string) => {
    setTournamentDialogCode(code)
  }, [])

  const handleCloseTournamentDialog = useCallback(() => {
    setTournamentDialogCode(null)
  }, [])

  // Memoized category lookups to avoid IIFE pattern in render
  const recommendCategory = useMemo(() => lobbyCategories.find((c) => c.code === 'recommend'), [lobbyCategories])
  const newCategory = useMemo(() => lobbyCategories.find((c) => c.code === 'new'), [lobbyCategories])
  const recentCategory = useMemo(() => lobbyCategories.find((c) => c.code === 'recently-played'), [lobbyCategories])

  // Bottom navigation items matching native PlayFame CustomTabBar
  const bottomNavItems = useMemo<BottomNavItem[]>(
    () => [
      {
        icon: <img src='/assets/images/icons/lobby.svg' alt='' />,
        label: 'Lobby',
        active: true, // Current screen is lobby
      },
      {
        icon: <img src='/assets/images/icons/megaphone.svg' alt='' />,
        label: 'Promotions',
      },
      {
        type: 'cta' as const,
        label: brand.ctaLabel ?? 'Get Coins',
        onClick: handleGetCoinsClick,
      },
      {
        icon: <img src='/assets/images/icons/notifications.svg' alt='' />,
        label: 'Notifications',
        badge: unreadCount,
        onClick: handleNotificationsClick,
      },
      {
        type: 'burger' as const,
        label: 'Menu',
        badge: 3,
        active: isSidebarOpen,
        onClick: toggleSidebar,
      },
    ],
    [isSidebarOpen, toggleSidebar, unreadCount, handleNotificationsClick, handleGetCoinsClick, brand.ctaLabel],
  )

  return (
    <>
      {/* Ensure root-layout is positioned relative so absolute children move with it */}
      <section id='root-layout' className='relative flex min-h-full flex-col'>
        <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer  w-full  min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card'>
          {/* PLAYFAME GLOBAL HEADER */}
          <Header scrolled={scrolled} />

          <div className='main-container limited flex-1'>
            {/* Feature Swimlane Section - icons now dynamic from registry */}
            <FeatureSwimlane onLoyaltyClick={handleLoyaltyClick} showLoyalty={hasLoyaltyFeatureSection} />

            {/* Sticky Categories Header - right after feature section */}
            <CategoryNavigation />

            {/* 1. Recommended Games - two rows */}
            {recommendCategory && recommendCategory.products.length > 0 ? (
              <GameSwimlane
                title={recommendCategory.title}
                icon={recommendCategory.icon}
                products={recommendCategory.products}
                categoryCode={recommendCategory.code}
                lines={2}
                viewAllHref={getLobbyCategoryRoute('playfame', recommendCategory.code)}
              />
            ) : null}

            {/* 2. Loyalty Widget — hidden for brands without loyalty program */}
            {hasLoyalty && <LoyaltySwimlane data-testid='lobby-layout-loyalty-click' onClick={handleLoyaltyClick} />}

            {/* 3. All New Games - large style */}
            {newCategory && newCategory.products.length > 0 ? (
              <GameSwimlane
                title={newCategory.title}
                icon={newCategory.icon}
                products={newCategory.products}
                categoryCode={newCategory.code}
                style='large'
                viewAllHref={getLobbyCategoryRoute('playfame', newCategory.code)}
              />
            ) : null}

            {/* 4. Tournament Swimlane */}
            {hasTournaments && <TournamentSwimlane onOpenDialog={handleOpenTournamentDialog} />}

            {/* 5. Creators Swimlane - Live streams (not on MegaBonanza) */}
            {hasCreators && <CreatorsSwimlane />}

            {/* 6. Recently Played */}
            {recentCategory && recentCategory.products.length > 0 ? (
              <GameSwimlane
                title={recentCategory.title}
                icon={recentCategory.icon}
                products={recentCategory.products}
                categoryCode={recentCategory.code}
                style={recentCategory.style as 'small' | 'large'}
                viewAllHref={getLobbyCategoryRoute('playfame', recentCategory.code)}
              />
            ) : null}

            {/* Remaining categories */}
            {lobbyCategories
              .filter((category) => !['recommend', 'new', 'recently-played'].includes(category.code))
              .map((category) => {
                if (category.type === 'jackpot') {
                  return <JackpotBannersList key={category.code} />
                }

                if (category.type === 'ref-frnd') {
                  return <ReferFriendBlock key={category.code} />
                }

                if (category.products.length > 0) {
                  return (
                    <GameSwimlane
                      key={category.code}
                      title={category.title}
                      icon={category.icon}
                      products={category.products}
                      categoryCode={category.code}
                      style={category.style as 'small' | 'large'}
                      viewAllHref={getLobbyCategoryRoute('playfame', category.code)}
                    />
                  )
                }
                return null
              })}
          </div>

          {/* Footer */}
          <Footer />

          {/* Mobile Bottom Navigation */}
          <BottomNavigation items={bottomNavItems} />
        </main>

        {/* Sidebar Drawer (slides in from right) */}
        <SidebarDrawer />

        {/* Tournament Dialog */}
        {hasTournaments && tournamentDialogCode && (
          <TournamentDialog tournamentCode={tournamentDialogCode} isOpen={true} onClose={handleCloseTournamentDialog} />
        )}
      </section>
    </>
  )
}
