import type { BrandId } from '@/app/brands'
import type { QuestlineOverallStatus, RewardType } from '@/app/types/questline'

/**
 * Sequential Slim questline brand assets.
 *
 * Scoped to the Sequential Slim dialog ONLY: jackpota, ace, and spindoo each ship a
 * full art set (header per status, locked badge, reward-type icons, close/info chrome).
 * MegaBonanza keeps its existing resolvers; every other brand falls back to presets.
 * Returning `null` lets callers chain to the MegaBonanza/Lucide/preset fallbacks.
 */

type SequentialSlimBrand = 'jackpota' | 'ace' | 'spindoo'

const SEQUENTIAL_SLIM_BRANDS: readonly SequentialSlimBrand[] = ['jackpota', 'ace', 'spindoo']

function isSequentialSlimBrand(brandId: BrandId): brandId is SequentialSlimBrand {
  return (SEQUENTIAL_SLIM_BRANDS as readonly string[]).includes(brandId)
}

function questlineAsset(brandId: SequentialSlimBrand, fileName: string): string {
  return `/assets/images/${brandId}/questlines/${fileName}`
}

function dialogAsset(brandId: SequentialSlimBrand, fileName: string): string {
  return `/assets/images/${brandId}/dialogs/${fileName}`
}

const REWARD_ICON_FILE: Partial<Record<RewardType, string>> = {
  GC: 'reward-gc.png',
  SC: 'reward-sc.png',
  FREE_SPINS: 'reward-free-spins.png',
  RANDOM: 'reward-random.png',
  COLLECTIBLE_PACK: 'reward-card-pack.png',
}

/**
 * Resolves the brand header banner for the Sequential Slim dialog by overall status.
 *
 * @returns Header art path for jackpota/ace/spindoo, or `null` for other brands.
 */
export function resolveSequentialSlimHeaderImage(
  brandId: BrandId,
  overallStatus: QuestlineOverallStatus | undefined,
): string | null {
  if (!isSequentialSlimBrand(brandId)) return null
  if (overallStatus === 'completed') return questlineAsset(brandId, 'sequential-header-completed.png')
  if (overallStatus === 'failed') return questlineAsset(brandId, 'sequential-header-failed.png')
  return questlineAsset(brandId, 'sequential-header.png')
}

/**
 * Resolves the brand locked-quest badge for the Sequential Slim dialog.
 *
 * @returns Locked badge path for jackpota/ace/spindoo, or `null` for other brands.
 */
export function resolveSequentialSlimLockedBadge(brandId: BrandId): string | null {
  if (!isSequentialSlimBrand(brandId)) return null
  return questlineAsset(brandId, 'quest-locked-badge.png')
}

/**
 * Resolves the brand reward-type icon for the Sequential Slim reward rail.
 *
 * @param fallbackIconUrl - Icon to use for unsupported brands or reward types.
 * @returns Brand reward icon path, or the supplied fallback.
 */
export function resolveSequentialSlimRewardIcon(
  brandId: BrandId,
  rewardType: RewardType,
  fallbackIconUrl: string | undefined,
): string | undefined {
  if (!isSequentialSlimBrand(brandId)) return fallbackIconUrl
  const fileName = REWARD_ICON_FILE[rewardType]
  return fileName ? dialogAsset(brandId, fileName) : fallbackIconUrl
}
