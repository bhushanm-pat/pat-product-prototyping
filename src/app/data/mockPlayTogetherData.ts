/**
 * Mock Play Together Data
 *
 * Provides mock coverage data for the Play Together Assistant feature.
 * Coverage percentage represents the portion of the player base that
 * can play this game together.
 *
 * @module data/mockPlayTogetherData
 */

import lobbyData from './mockLobbyData.json'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

/**
 * Coverage rating based on percentage
 */
export type CoverageRating = 'excellent' | 'good' | 'limited' | 'restricted'

/**
 * Coverage info for a single game
 */
export interface GameCoverageInfo {
  code: string
  title: string
  supplierCode: string
  coveragePercent: number
  rating: CoverageRating
  imageUrl: string
}

/**
 * Current game coverage with full details
 */
export interface CurrentGameCoverage {
  code: string
  title: string
  coveragePercent: number
  rating: CoverageRating
}

/* -----------------------------------------------------------------------------
 * Mock Data Generation
 * -------------------------------------------------------------------------- */

/**
 * Supplier coverage profiles (mock - simulates different supplier coverage)
 */
const SUPPLIER_COVERAGE_PROFILES: Record<string, { baseCoverage: number; variance: number }> = {
  '3oaksgaming': { baseCoverage: 98, variance: 3 },
  evoplay: { baseCoverage: 88, variance: 8 },
  playson: { baseCoverage: 92, variance: 6 },
  rubyplay: { baseCoverage: 97, variance: 4 },
  koala: { baseCoverage: 99, variance: 2 },
  pragmatic: { baseCoverage: 78, variance: 12 },
  m2play: { baseCoverage: 85, variance: 10 },
  'gaming-corps': { baseCoverage: 96, variance: 5 },
  '4theplayer': { baseCoverage: 88, variance: 8 },
  default: { baseCoverage: 90, variance: 8 },
}

/**
 * Seeded random number generator for consistent mock data
 */
function seededRandom(seed: string): number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  const x = Math.sin(hash) * 10000
  return x - Math.floor(x)
}

/**
 * Calculate coverage percentage for a game based on supplier
 */
function calculateCoveragePercent(gameCode: string, supplierCode: string): number {
  const defaultProfile = { baseCoverage: 90, variance: 8 }
  const profile = SUPPLIER_COVERAGE_PROFILES[supplierCode] ?? defaultProfile
  const random = seededRandom(gameCode)
  // Generate coverage within variance range
  const variance = (random - 0.5) * 2 * profile.variance
  const coverage = Math.round(profile.baseCoverage + variance)
  return Math.min(100, Math.max(50, coverage))
}

/**
 * Get coverage rating from percentage
 */
function getCoverageRating(percent: number): CoverageRating {
  if (percent >= 95) return 'excellent'
  if (percent >= 80) return 'good'
  if (percent >= 60) return 'limited'
  return 'restricted'
}

/* -----------------------------------------------------------------------------
 * Data Access Functions
 * -------------------------------------------------------------------------- */

/**
 * Get all games from lobby data with coverage info
 */
function getAllGamesWithCoverage(): GameCoverageInfo[] {
  const allProducts: GameCoverageInfo[] = []
  const seenCodes = new Set<string>()

  for (const category of lobbyData.categories) {
    for (const product of category.products) {
      if (seenCodes.has(product.code)) continue
      seenCodes.add(product.code)

      const coveragePercent = calculateCoveragePercent(product.code, product.supplierCode)

      allProducts.push({
        code: product.code,
        title: product.title,
        supplierCode: product.supplierCode,
        coveragePercent,
        rating: getCoverageRating(coveragePercent),
        imageUrl: `/assets/images/game-thumbnails/${product.code}.webp`,
      })
    }
  }

  return allProducts
}

/**
 * Get top games sorted by coverage (highest first)
 * @param limit - Maximum number of games to return (default: 20)
 */
export function getTopPlayTogetherGames(limit = 20): GameCoverageInfo[] {
  const allGames = getAllGamesWithCoverage()

  // Sort by coverage (highest first), then by title for consistency
  allGames.sort((a, b) => {
    if (b.coveragePercent !== a.coveragePercent) {
      return b.coveragePercent - a.coveragePercent
    }
    return a.title.localeCompare(b.title)
  })

  return allGames.slice(0, limit)
}

/**
 * Get coverage info for a specific game
 * @param code - Game product code
 */
export function getGameCoverage(code: string): CurrentGameCoverage | null {
  const allGames = getAllGamesWithCoverage()
  const game = allGames.find((g) => g.code === code)

  if (!game) {
    // Return mock data for unknown games
    return {
      code,
      title: 'Unknown Game',
      coveragePercent: 78,
      rating: 'good',
    }
  }

  return {
    code: game.code,
    title: game.title,
    coveragePercent: game.coveragePercent,
    rating: game.rating,
  }
}

/**
 * Search games by name and return with coverage info
 * @param query - Search query string
 * @param limit - Maximum results (default: 5)
 */
export function searchGamesWithCoverage(query: string, limit = 5): GameCoverageInfo[] {
  if (!query.trim()) return []

  const allGames = getAllGamesWithCoverage()
  const lowerQuery = query.toLowerCase()

  const matches = allGames.filter((game) => game.title.toLowerCase().includes(lowerQuery))

  // Sort by coverage (highest first)
  matches.sort((a, b) => b.coveragePercent - a.coveragePercent)

  return matches.slice(0, limit)
}

/**
 * Get a mock "current game" based on route or default
 * For demo purposes, returns a random game from the top picks
 */
export function getCurrentGameMock(): CurrentGameCoverage {
  return {
    code: 'oa_sweet_bonanza',
    title: 'Sweet Bonanza',
    coveragePercent: 78,
    rating: 'good',
  }
}
