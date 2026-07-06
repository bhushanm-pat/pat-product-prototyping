/**
 * Test factories for the shared gamification domain.
 *
 * Co-located with the `AchievementFacts` type owner so additions to the type
 * surface here first and propagate to every consuming suite automatically.
 * Not a test file — Vitest only collects `*.test.*`/`*.spec.*`, so this module
 * is never run as a suite.
 */

import type { AchievementFacts } from '@/shared/gamification/achievements'

/**
 * Build an `AchievementFacts` baseline with all-zero/false/null values.
 *
 * Pass `overrides` to replace any subset of fields for a given scenario.
 *
 * @param overrides - Partial facts merged over the all-zero baseline.
 * @returns A complete `AchievementFacts` value.
 * @example
 * const facts = makeAchievementFacts({ collectionOwned: 20, queuedPacks: 5 })
 */
export function makeAchievementFacts(overrides: Partial<AchievementFacts> = {}): AchievementFacts {
  return {
    nicknameSet: false,
    avatarCustomized: false,
    collectionOwned: 0,
    collectionTotal: 100,
    queuedPacks: 0,
    activePackReady: false,
    unlockedFrameCount: 0,
    equippedFrame: false,
    seriesBankedResult: false,
    seriesBestRank: null,
    returnTicketPlanned: false,
    returnTicketFulfilled: false,
    playPaceUniqueGames: 0,
    luckyDropBestMultiplier: 0,
    luckyDropStrikeCount: 0,
    ...overrides,
  }
}
