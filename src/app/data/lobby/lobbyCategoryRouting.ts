import type { BrandId } from '@/app/brands'
import { getLobbyCategories, type LobbyGame } from '@/app/data/lobby/lobbyData'
import { getLobbyGames } from '@/app/data/lobby/lobbyGameSelectors'

export interface ResolvedLobbyCategory {
  code: string
  title: string
  products: LobbyGame[]
}

const DEFAULT_CATEGORY_PATH_ALIASES: Record<string, string> = {
  '/games': 'slots',
  '/games/slots': 'slots',
  '/games/live-dealer': 'live-casino',
  '/games/slots/best-for-you': 'recommend',
  '/games/slots/popular': 'recommend',
  '/games/slots/recently-played': 'recently-played',
  '/games/slots/newest': 'new',
  '/games/slots/hold-and-win': 'hold-and-win',
  '/games/slots/megaways': 'megaways',
  '/games/slots/classic-games': 'classic-games',
  '/games/slots/play-the-feature': 'play-the-feature',
  '/games/slots/cascading-n-tumble': 'cascading-n-tumble',
  '/games/slots/unlimited-play': 'unlimited-play',
  '/games/slots/exclusive-gc': 'exclusive',
  '/games/slots/jackpots': 'jackpot',
  '/games/slingo': 'slingo',
  '/games/arcade': 'arcade',
}

const JACKPOTA_CATEGORY_PATH_ALIASES: Record<string, string> = {
  '/home': 'recommend',
  '/games': 'slots',
  '/games/slots': 'slots',
  '/games/slots/best-for-you': 'recommend',
  '/games/slots/popular': 'top',
  '/games/slots/newest': 'new',
  '/games/slots/jackpotaexclusive': 'JPTEXCL',
  '/games/slots/hold-and-win': 'HAW',
  '/games/slots/classic-games': 'Cla',
  '/games/slots/3potsmania': '3potsmania',
  '/games/live-dealer': 'LIVE',
  '/games/slots/megaways': 'Meg',
  '/games/arcade': 'ARC',
  '/games/slots/unlimited-play': 'infinite',
  '/games/slots/recently-played': 'last_played',
  '/games/slots/spins-and-wins': 'SNW',
  '/games/slots/cascading-n-tumble': 'TRF',
  '/games/slots/play-the-feature': 'PTF',
  '/games/slots/exclusive-gc': 'GCT',
}

const MEGABONANZA_CATEGORY_ROUTES: Record<string, string> = {
  recommend: '/games/slots/popular',
  top: '/games/slots/popular',
  'recently-played': '/games/slots/recently-played',
  new: '/games/slots/newest',
  'hold-and-win': '/games/slots/hold-and-win',
  megaways: '/games/slots/megaways',
  'classic-games': '/games/slots/classic-games',
  'play-the-feature': '/games/slots/play-the-feature',
  'cascading-n-tumble': '/games/slots/cascading-n-tumble',
  'unlimited-play': '/games/slots/unlimited-play',
  exclusive: '/games/slots/exclusive-gc',
  jackpot: '/games/slots/jackpots',
  'live-casino': '/games/live-dealer',
  slingo: '/games/slingo',
  arcade: '/games/arcade',
  slots: '/games/slots',
  themes: '/games/slots/themes',
  'ref-frnd': '/refer-friend',
}

const JACKPOTA_CATEGORY_ROUTES: Record<string, string> = {
  recommend: '/games/slots/best-for-you',
  top: '/games/slots/popular',
  new: '/games/slots/newest',
  JPTEXCL: '/games/slots/jackpotaexclusive',
  HAW: '/games/slots/hold-and-win',
  Cla: '/games/slots/classic-games',
  '3potsmania': '/games/slots/3potsmania',
  LIVE: '/games/live-dealer',
  Meg: '/games/slots/megaways',
  ARC: '/games/arcade',
  infinite: '/games/slots/unlimited-play',
  last_played: '/games/slots/recently-played',
  'world-cup-lucky-wins': '/games/slots/themes/sports',
  SNW: '/games/slots/spins-and-wins',
  TRF: '/games/slots/cascading-n-tumble',
  PTF: '/games/slots/play-the-feature',
  GCT: '/games/slots/exclusive-gc',
  slots: '/games/slots',
}

const SPINDOO_CATEGORY_ROUTES: Record<string, string> = {
  '3oaks_tournaments': '/promotions/summer-splash',
  recommend: '/games/slots/best-for-you',
  top: '/games/slots/popular',
  last_played: '/games/slots/recently-played',
  recnew: '/games/slots/recommended-new',
  SNW: '/games/slots/spins-and-wins',
  PJP: '/games/slots/jackpot-play',
  HAW: '/games/slots/hold-and-win',
  Cla: '/games/slots/classic-games',
  Meg: '/games/slots/megaways',
  TRF: '/games/slots/cascading-n-tumble',
  new: '/games/slots/newest',
  slots: '/games/slots',
  PTF: '/games/slots/play-the-feature',
  ARC: '/games/arcade',
  GCT: '/games/slots/exclusive-gc',
  infinite: '/games/slots/unlimited-play',
}

const SPINDOO_CATEGORY_TITLES: Record<string, string> = {
  recommend: 'Best For You',
  top: 'Top',
  last_played: 'Recently Played',
  recnew: 'Recommended New',
  SNW: 'Spins & Wins',
  PJP: 'Jackpot Play',
  HAW: 'Hold & Win',
  Cla: 'Classic',
  Meg: 'Megaways',
  TRF: 'Cascading',
  new: 'New',
  slots: 'Slots',
  PTF: 'Feature',
  ARC: 'Arcade',
  GCT: 'Exclusive GC',
  infinite: 'Unlimited Play',
  '3oaks_tournaments': '3 Oaks HOT Picks',
}

const ACE_CATEGORY_ROUTES: Record<string, string> = {
  recommend: '/games/slots/best-for-you',
  top: '/games/slots/popular',
  top10: '/games/slots/top10',
  GSP: '/games/slots/golden-spins',
  last_played: '/games/slots/recently-played',
  recnew: '/games/slots/recommended-new',
  SNW: '/games/slots/spins-and-wins',
  SLINGO: '/games/slingo',
  HAW: '/games/slots/hold-and-win',
  Cla: '/games/slots/classic-games',
  Meg: '/games/slots/megaways',
  TRF: '/games/slots/cascading-n-tumble',
  new: '/games/slots/newest',
  slots: '/games/slots',
  PTF: '/games/slots/play-the-feature',
  ARC: '/games/arcade',
  GCT: '/games/slots/exclusive-gc',
  infinite: '/games/slots/unlimited-play',
}

const ACE_CATEGORY_TITLES: Record<string, string> = {
  recommend: 'Best For You',
  top: 'Top',
  last_played: 'Recently Played',
  recnew: 'Recommended New',
  SNW: 'Spins & Wins',
  HAW: 'Hold & Win',
  Cla: 'Classic',
  Meg: 'Megaways',
  TRF: 'Cascading',
  new: 'New',
  slots: 'Slots',
  SLINGO: 'Slingo',
  PTF: 'Feature',
  ARC: 'Arcade',
  GCT: 'Exclusive GC',
  infinite: 'Unlimited Play',
  top10: 'Top 10 in Your State',
  GSP: 'Golden Spins',
}

const B2_CATEGORY_PATH_ALIASES: Record<string, string> = {
  '/home': 'recommend',
  '/games': 'slots',
  '/games/slots': 'slots',
  '/games/slots/best-for-you': 'recommend',
  '/games/slots/popular': 'top',
  '/games/slots/recently-played': 'last_played',
  '/games/slots/newest': 'new',
  '/games/slots/recommended-new': 'recnew',
  '/games/slots/spins-and-wins': 'SNW',
  '/games/slots/hold-and-win': 'HAW',
  '/games/slots/classic-games': 'Cla',
  '/games/slots/megaways': 'Meg',
  '/games/slots/cascading-n-tumble': 'TRF',
  '/games/slots/play-the-feature': 'PTF',
  '/games/slots/exclusive-gc': 'GCT',
  '/games/slots/unlimited-play': 'infinite',
  '/games/arcade': 'ARC',
}

const SPINDOO_CATEGORY_PATH_ALIASES: Record<string, string> = {
  ...B2_CATEGORY_PATH_ALIASES,
  '/games/slots/jackpot-play': 'PJP',
  '/promotions/summer-splash': '3oaks_tournaments',
}

const ACE_CATEGORY_PATH_ALIASES: Record<string, string> = {
  ...B2_CATEGORY_PATH_ALIASES,
  '/games/slingo': 'SLINGO',
  '/games/slots/top10': 'top10',
  '/games/slots/golden-spins': 'GSP',
}

const CATEGORY_ROUTES_BY_BRAND: Partial<Record<BrandId, Record<string, string>>> = {
  megabonanza: MEGABONANZA_CATEGORY_ROUTES,
  jackpota: JACKPOTA_CATEGORY_ROUTES,
  spindoo: SPINDOO_CATEGORY_ROUTES,
  ace: ACE_CATEGORY_ROUTES,
}

const CATEGORY_PATH_ALIASES_BY_BRAND: Partial<Record<BrandId, Record<string, string>>> = {
  jackpota: JACKPOTA_CATEGORY_PATH_ALIASES,
  spindoo: SPINDOO_CATEGORY_PATH_ALIASES,
  ace: ACE_CATEGORY_PATH_ALIASES,
}

const CATEGORY_TITLES_BY_BRAND: Partial<Record<BrandId, Record<string, string>>> = {
  spindoo: SPINDOO_CATEGORY_TITLES,
  ace: ACE_CATEGORY_TITLES,
}

/**
 * Resolve a lobby category code to an in-app route.
 */
export function getLobbyCategoryRoute(brandId: BrandId, categoryCode: string): string {
  const routes = CATEGORY_ROUTES_BY_BRAND[brandId]
  if (routes) return routes[categoryCode] ?? `/games/slots/${categoryCode}`

  return `/games/slots/${categoryCode}`
}

/**
 * Resolve a production-shaped games URL to a lobby category.
 */
export function resolveLobbyCategoryForPath(brandId: BrandId, pathname: string): ResolvedLobbyCategory {
  const categories = getLobbyCategories(brandId)
  const normalizedPath = pathname.replace(/\/$/, '')
  const pathAliases = CATEGORY_PATH_ALIASES_BY_BRAND[brandId] ?? DEFAULT_CATEGORY_PATH_ALIASES
  const aliasCode = pathAliases[normalizedPath]
  const slug = normalizedPath.split('/').filter(Boolean).at(-1)

  if (normalizedPath === '/games/slots/favorites') {
    return { code: 'favorites', title: 'Favorite Games', products: [] }
  }

  const category = categories.find((item) => item.code === aliasCode) ?? categories.find((item) => item.code === slug)

  if (!category) {
    const requestedCode = aliasCode ?? slug
    const title = requestedCode ? CATEGORY_TITLES_BY_BRAND[brandId]?.[requestedCode] : undefined
    if (requestedCode && title) return { code: requestedCode, title, products: [] }
  }

  const fallbackCategory = category ?? categories.find((item) => item.code === 'slots') ?? categories[0]

  if (!fallbackCategory) {
    return { code: 'all-games', title: 'Games', products: getLobbyGames(brandId) }
  }

  return { code: fallbackCategory.code, title: fallbackCategory.title, products: fallbackCategory.products }
}
