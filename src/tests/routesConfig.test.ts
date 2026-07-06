import { describe, expect, it } from 'vitest'
import {
  APP_ROUTE_PATHS,
  DESKTOP_PREVIEW_ROUTES,
  ROUTE_RIGHT_PANEL_AFFINITY,
  buildBrandSearch,
  buildBrandedPath,
  buildFavoritesRoute,
  buildGameRoute,
  buildGoldCoinsRoute,
  getRouteMetadataByPath,
  getRouteRightPanelAffinity,
} from '@/app/config/routes'

describe('route metadata registry', () => {
  it('derives desktop preview paths from registered routes', () => {
    expect(Array.from(DESKTOP_PREVIEW_ROUTES)).toEqual([
      APP_ROUTE_PATHS.profile,
      APP_ROUTE_PATHS.myProfile,
      APP_ROUTE_PATHS.newProfile,
    ])

    for (const path of DESKTOP_PREVIEW_ROUTES) {
      expect(getRouteMetadataByPath(path)?.path).toBe(path)
    }
  })

  it('derives right-panel affinity paths from registered routes', () => {
    expect(Array.from(ROUTE_RIGHT_PANEL_AFFINITY)).toEqual([[APP_ROUTE_PATHS.albums, 'collectibles']])
    expect(getRouteRightPanelAffinity(APP_ROUTE_PATHS.albums)).toBe('collectibles')
    expect([getRouteRightPanelAffinity(APP_ROUTE_PATHS.shop)]).toEqual([undefined])

    for (const path of ROUTE_RIGHT_PANEL_AFFINITY.keys()) {
      expect(getRouteMetadataByPath(path)?.path).toBe(path)
    }
  })

  it('builds brand-aware app URLs without changing existing strings', () => {
    expect(buildBrandSearch('playfame')).toBe('?b=playfame')
    expect(buildBrandedPath('/player-safety', 'playfame')).toBe('/player-safety?b=playfame')
    expect(buildGameRoute('oa_aztec_fire', 'playfame')).toBe('/game/oa_aztec_fire?b=playfame')
    expect(buildFavoritesRoute('megabonanza')).toBe('/games/slots/favorites?b=megabonanza')
    expect(buildGoldCoinsRoute('jackpota')).toBe('/gold-coins?b=jackpota')
  })
})
