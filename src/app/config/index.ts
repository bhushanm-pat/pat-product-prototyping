/**
 * PlayFame Configuration Module
 *
 * Central export for all configuration constants.
 */

export { XP_VARIANT, LEVEL_UP_ANIMATION_DURATION_MS, XP_PER_SC_WAGERED } from './loyalty'
export { type FeatureId } from './features'
export {
  APP_ROUTE_PATHS,
  APP_ROUTE_REGISTRY,
  APP_ROUTES,
  DESKTOP_PREVIEW_ROUTES,
  ROUTE_RIGHT_PANEL_AFFINITY,
  getRouteMetadataByPath,
  getRouteRightPanelAffinity,
  type AppRouteId,
  type AppRouteMetadata,
  type AppRoutePath,
  type RouteRightPanelAffinity,
} from './routes'
