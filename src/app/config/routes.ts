/**
 * App route metadata registry.
 *
 * Keeps route path patterns, desktop-preview support, and route-level panel
 * affinity in one place without importing page components.
 */

import type { BrandId } from '@/app/brands'

/** Right-panel tab ids that can be selected by route metadata. */
export type RouteRightPanelAffinity = 'collectibles'
export type AppConcretePath = `/${string}`
export type AppBrandedPath = `${AppConcretePath}?b=${BrandId}`
export type AppBrandSearch = `?b=${BrandId}`

type AppRouteEntry = {
  readonly path: `/${string}`
  readonly desktopPreview?: true
  readonly rightPanelTab?: RouteRightPanelAffinity
}

const defineRoutes = <const Routes extends Record<string, AppRouteEntry>>(routes: Routes) => routes

/**
 * Registered app route path patterns keyed by stable route id.
 */
export const APP_ROUTE_REGISTRY = defineRoutes({
  root: { path: '/' },
  home: { path: '/home' },
  promotions: { path: '/promotions/:id?' },
  game: { path: '/game/:id?' },
  games: { path: '/games/*' },
  shop: { path: '/shop' },
  shopOld: { path: '/shop-old' },
  goldCoins: { path: '/gold-coins' },
  shopNew: { path: '/shop-new' },
  search: { path: '/search' },
  profile: { path: '/profile', desktopPreview: true },
  myProfile: { path: '/my-profile', desktopPreview: true },
  referFriend: { path: '/refer-friend' },
  transactions: { path: '/transactions' },
  playerSafety: { path: '/player-safety' },
  newProfile: { path: '/new-profile', desktopPreview: true },
  creatorProfile: { path: '/creator/:handle' },
  creatorLive: { path: '/creator/:handle/live' },
  albums: { path: '/albums', rightPanelTab: 'collectibles' },
  redeem: { path: '/redeem' },
})

export type AppRouteId = keyof typeof APP_ROUTE_REGISTRY
export type AppRoutePath = (typeof APP_ROUTE_REGISTRY)[AppRouteId]['path']
export type AppRouteMetadata = {
  readonly [RouteId in AppRouteId]: (typeof APP_ROUTE_REGISTRY)[RouteId] & { readonly id: RouteId }
}[AppRouteId]

/**
 * App route metadata as an ordered list.
 */
export const APP_ROUTES = Object.entries(APP_ROUTE_REGISTRY).map(([id, route]) => ({
  id,
  ...route,
})) as readonly AppRouteMetadata[]

/**
 * Route path patterns keyed by route id for router construction.
 */
export const APP_ROUTE_PATHS = Object.fromEntries(APP_ROUTES.map((route) => [route.id, route.path])) as {
  readonly [RouteId in AppRouteId]: (typeof APP_ROUTE_REGISTRY)[RouteId]['path']
}

/**
 * Builds the brand query string used by app mock navigation.
 */
export function buildBrandSearch(brandId: BrandId): AppBrandSearch {
  return `?b=${brandId}`
}

/**
 * Builds an app path with the active brand query string attached.
 */
export function buildBrandedPath(pathname: AppConcretePath, brandId: BrandId): AppBrandedPath {
  return `${pathname}${buildBrandSearch(brandId)}`
}

/**
 * Builds a concrete branded route to a game detail page.
 */
export function buildGameRoute(gameCode: string, brandId: BrandId): AppBrandedPath {
  return buildBrandedPath(`/game/${gameCode}`, brandId)
}

/**
 * Builds the branded route to saved favorite slot games.
 */
export function buildFavoritesRoute(brandId: BrandId): AppBrandedPath {
  return buildBrandedPath('/games/slots/favorites', brandId)
}

/**
 * Builds the branded route to the Gold Coins page.
 */
export function buildGoldCoinsRoute(brandId: BrandId): AppBrandedPath {
  return buildBrandedPath(APP_ROUTE_PATHS.goldCoins, brandId)
}

const APP_ROUTES_BY_PATH = new Map<string, AppRouteMetadata>(APP_ROUTES.map((route) => [route.path, route] as const))

const routeSupportsDesktopPreview = (route: AppRouteMetadata): route is AppRouteMetadata & { desktopPreview: true } =>
  'desktopPreview' in route

const routeHasRightPanelAffinity = (
  route: AppRouteMetadata,
): route is AppRouteMetadata & { rightPanelTab: RouteRightPanelAffinity } => 'rightPanelTab' in route

/**
 * Routes that support desktop preview mode.
 */
export const DESKTOP_PREVIEW_ROUTES: ReadonlySet<string> = new Set(
  APP_ROUTES.filter(routeSupportsDesktopPreview).map((route) => route.path),
)

/**
 * Exact route path to right-panel tab affinity.
 */
export const ROUTE_RIGHT_PANEL_AFFINITY: ReadonlyMap<string, RouteRightPanelAffinity> = new Map(
  APP_ROUTES.filter(routeHasRightPanelAffinity).map((route) => [route.path, route.rightPanelTab] as const),
)

/**
 * Finds route metadata by registered path pattern.
 *
 * @param pathPattern - Registered route path pattern.
 * @returns Route metadata for the path pattern, when registered.
 */
export function getRouteMetadataByPath(pathPattern: string): AppRouteMetadata | undefined {
  return APP_ROUTES_BY_PATH.get(pathPattern)
}

/**
 * Gets right-panel tab affinity for an exact pathname.
 *
 * @param pathname - Current browser pathname.
 * @returns Matching right-panel tab affinity, when configured.
 */
export function getRouteRightPanelAffinity(pathname: string): RouteRightPanelAffinity | undefined {
  return ROUTE_RIGHT_PANEL_AFFINITY.get(pathname)
}
