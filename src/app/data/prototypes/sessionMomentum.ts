import type { BrandId } from '@/app/brands'
import { getLobbyCategories, getLobbyGameByCode, type LobbyGame } from '@/app/data/getLobbyGames'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

export interface SessionMomentumSuggestion {
  currentGame: LobbyGame
  nextGame: LobbyGame
  categoryTitle: string
}

export interface SessionEncoreState {
  count: number
  isReady: boolean
  eyebrow: string
  title: string
  text: string
  nextActionLabel: string
}

/** Returns whether the active brand can show the after-spin momentum dock. */
export function isSessionMomentumSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Returns whether the active brand can show the repeat-spin Encore state. */
export function isSessionEncoreSupported(brandId: BrandId): boolean {
  return brandId === 'jackpota' || brandId === 'megabonanza'
}

/** Resolves the target-brand repeat-spin Encore copy for the after-spin dock. */
export function getSessionEncoreState(brandId: BrandId, spinCount: number): SessionEncoreState | null {
  if (!isSessionEncoreSupported(brandId) || spinCount <= 0) return null

  const count = Math.min(spinCount, 3)
  const isReady = spinCount >= 3

  return {
    count,
    isReady,
    eyebrow: `Encore · ${String(count)}/3`,
    title: isReady ? 'Encore ready' : 'Build an encore',
    text: isReady
      ? 'Three spins settled. Keep this game going or try one nearby pick.'
      : 'Repeat spins build a quick encore choice without leaving the game.',
    nextActionLabel: isReady ? 'Try nearby' : 'Try next',
  }
}

function findCategoryWithGame(brandId: BrandId, gameCode: string) {
  return getLobbyCategories(brandId).find((category) => category.products.some((game) => game.code === gameCode))
}

function findNextGame(currentCode: string, games: LobbyGame[]): LobbyGame | null {
  if (games.length === 0) return null

  const currentIndex = games.findIndex((game) => game.code === currentCode)
  if (currentIndex === -1) return games[0] ?? null

  return games[(currentIndex + 1) % games.length] ?? null
}

/** Resolves current and next games for the after-spin momentum dock. */
export function getSessionMomentumSuggestion(
  brandId: BrandId,
  gameCode: string | undefined,
): SessionMomentumSuggestion | null {
  if (!gameCode || !isSessionMomentumSupported(brandId)) return null

  const currentGame = getLobbyGameByCode(brandId, gameCode)
  if (!currentGame) return null

  const category = findCategoryWithGame(brandId, gameCode) ?? getLobbyCategories(brandId)[0]
  const fallbackGames = getLobbyCategories(brandId).flatMap((item) => item.products)
  const categoryNextGame = category ? findNextGame(currentGame.code, category.products) : null
  const fallbackNextGame = findNextGame(currentGame.code, fallbackGames)
  const nextGame =
    categoryNextGame?.code === currentGame.code ? fallbackNextGame : (categoryNextGame ?? fallbackNextGame)

  if (!nextGame) return null

  return {
    currentGame,
    nextGame,
    categoryTitle: category?.title ?? 'Games',
  }
}
