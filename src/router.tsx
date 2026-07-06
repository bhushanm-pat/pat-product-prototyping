/**
 * Router Configuration
 *
 * Defines the application routes for the PlayFame mock.
 * All pages are lazy-loaded to reduce the main bundle size.
 *
 * Errors are handled by RouterErrorFallback which renders via portal
 * to escape PlayFame container constraints.
 *
 * GlobalDialogs is rendered via the RootLayout to ensure dialogs work
 * from any page.
 *
 * useAutoInitOffers is called in RootLayout to create preset offers on first load.
 */

import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from 'react-router-dom'
import { RouterErrorFallback } from '@/demo-ui'
import { GlobalDialogs } from '@/app/components/dialogs/GlobalDialogs'
import { AppRuntimeEffects } from '@/app/components/runtime/AppRuntimeEffects'
import { APP_ROUTE_PATHS } from '@/app/config/routes'
import { useAutoInitOffers } from '@/app/hooks/auto-init/useAutoInitOffers'
import { usePlayPaceTracking } from '@/app/hooks/usePlayPaceTracking'
import { useIsFeatureAvailable } from '@/app/brands'
import { useUrlStateSync } from '@/hooks/useUrlStateSync'
import { useAutoTabSync } from '@/demo-ui/hooks/useAutoTabSync'

/* ============================================
   LAZY PAGE IMPORTS — code-split per route
   ============================================ */

const LobbyPage = lazy(() => import('@/app/pages/LobbyPage').then((m) => ({ default: m.LobbyPage })))
const PromotionsPage = lazy(() => import('@/app/pages/PromotionsPage').then((m) => ({ default: m.PromotionsPage })))
const GamePage = lazy(() => import('@/app/pages/GamePage').then((m) => ({ default: m.GamePage })))
const GamesCategoryPage = lazy(() =>
  import('@/app/pages/GamesCategoryPage').then((m) => ({ default: m.GamesCategoryPage })),
)
const ShopPage = lazy(() => import('@/app/pages/ShopPage').then((m) => ({ default: m.ShopPage })))
const ShopNewPage = lazy(() => import('@/app/pages/ShopNewPage').then((m) => ({ default: m.ShopNewPage })))
const SearchPage = lazy(() => import('@/app/pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const ProfilePage = lazy(() => import('@/app/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const ReferFriendPage = lazy(() => import('@/app/pages/ReferFriendPage').then((m) => ({ default: m.ReferFriendPage })))
const TransactionsPage = lazy(() =>
  import('@/app/pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })),
)
const PlayerSafetyPage = lazy(() =>
  import('@/app/pages/PlayerSafetyPage').then((m) => ({ default: m.PlayerSafetyPage })),
)
const NewProfilePage = lazy(() =>
  import('@/app/pages/NewProfilePage/NewProfilePage').then((m) => ({ default: m.NewProfilePage })),
)
const CreatorProfilePage = lazy(() =>
  import('@/app/pages/CreatorProfilePage').then((m) => ({ default: m.CreatorProfilePage })),
)
const CreatorLiveStreamPage = lazy(() =>
  import('@/app/pages/CreatorLiveStreamPage').then((m) => ({ default: m.CreatorLiveStreamPage })),
)
const AlbumsPage = lazy(() => import('@/app/pages/AlbumsPage').then((m) => ({ default: m.AlbumsPage })))
const RedeemPage = lazy(() => import('@/app/pages/RedeemPage/RedeemPage').then((m) => ({ default: m.RedeemPage })))

/**
 * Root layout that wraps all routes.
 * - Renders GlobalDialogs so they're available on every page
 * - Calls useAutoInitOffers to create preset offers on first load
 * - Calls useUrlStateSync to apply URL params on first load
 */
function RootLayout() {
  // Auto-initialize preset offers on first load
  useAutoInitOffers()

  // Apply URL parameters to stores on initial load (enables shareable URLs)
  useUrlStateSync()

  // Sync right-panel tab with active route and dialogs
  useAutoTabSync()

  // Track current-visit facts for the Play Pace prototype
  usePlayPaceTracking()

  return (
    <>
      <AppRuntimeEffects />
      <Suspense>
        <Outlet />
      </Suspense>
      <GlobalDialogs />
    </>
  )
}

function PlayFameCreatorRoute({ children }: { children: ReactNode }) {
  const hasCreators = useIsFeatureAvailable('creators-swimlane')

  if (!hasCreators) {
    return <Navigate to='/' replace />
  }

  return children
}

const router = createBrowserRouter([
  {
    // Root route catches all errors and renders via portal
    element: <RootLayout />,
    errorElement: <RouterErrorFallback />,
    children: [
      {
        path: APP_ROUTE_PATHS.root,
        element: <LobbyPage />,
      },
      {
        path: APP_ROUTE_PATHS.home,
        element: <LobbyPage />,
      },
      {
        path: APP_ROUTE_PATHS.promotions,
        element: <PromotionsPage />,
      },
      {
        path: APP_ROUTE_PATHS.game,
        element: <GamePage />,
      },
      {
        path: APP_ROUTE_PATHS.games,
        element: <GamesCategoryPage />,
      },
      {
        path: APP_ROUTE_PATHS.shop,
        element: <ShopNewPage />,
      },
      {
        path: APP_ROUTE_PATHS.shopOld,
        element: <ShopPage />,
      },
      {
        path: APP_ROUTE_PATHS.goldCoins,
        element: <ShopNewPage />,
      },
      {
        path: APP_ROUTE_PATHS.shopNew,
        element: <ShopNewPage />,
      },
      {
        path: APP_ROUTE_PATHS.search,
        element: <SearchPage />,
      },
      {
        path: APP_ROUTE_PATHS.profile,
        element: <ProfilePage />,
      },
      {
        path: APP_ROUTE_PATHS.myProfile,
        element: <ProfilePage />,
      },
      {
        path: APP_ROUTE_PATHS.referFriend,
        element: <ReferFriendPage />,
      },
      {
        path: APP_ROUTE_PATHS.transactions,
        element: <TransactionsPage />,
      },
      {
        path: APP_ROUTE_PATHS.playerSafety,
        element: <PlayerSafetyPage />,
      },
      {
        path: APP_ROUTE_PATHS.newProfile,
        element: <NewProfilePage />,
      },
      {
        path: APP_ROUTE_PATHS.creatorProfile,
        element: (
          <PlayFameCreatorRoute>
            <CreatorProfilePage />
          </PlayFameCreatorRoute>
        ),
      },
      {
        path: APP_ROUTE_PATHS.creatorLive,
        element: (
          <PlayFameCreatorRoute>
            <CreatorLiveStreamPage />
          </PlayFameCreatorRoute>
        ),
      },
      {
        path: APP_ROUTE_PATHS.albums,
        element: <AlbumsPage />,
      },
      {
        path: APP_ROUTE_PATHS.redeem,
        element: <RedeemPage />,
      },
    ],
  },
])

/**
 * Renders the App Router mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function AppRouter() {
  return <RouterProvider router={router} />
}
