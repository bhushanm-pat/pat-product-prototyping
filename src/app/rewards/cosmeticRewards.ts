import type { BrandId } from '@/app/brands'
import { useBrandStore } from '@/app/brands/brandStore'
import { getFrameDef, type SeriesCareerFacts, type SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'

export type CosmeticRewardLike = {
  type: string
  frameId?: string
}

export interface RouteCosmeticRewardsOptions {
  brandId?: BrandId
}

const VALID_FRAME_IDS = new Set<string>(['finisher', 'top10', 'champion'])

/** Normalizes loose reward payloads into the cosmetics store frame contract. */
export function normalizeAvatarFrameId(frameId: string | undefined): SeriesFrameId {
  return VALID_FRAME_IDS.has(frameId ?? '') ? (frameId as SeriesFrameId) : 'finisher'
}

/** Returns the career facts needed to unlock the requested frame. */
export function factsForAvatarFrame(frameId: SeriesFrameId): Partial<SeriesCareerFacts> {
  switch (frameId) {
    case 'finisher':
      return { bankedResult: true }
    case 'top10':
      return { bankedResult: true, bestRank: 10 }
    case 'champion':
      return { bankedResult: true, bestRank: 1 }
  }
}

/** User-facing frame reward label for non-achievement reward surfaces. */
export function formatAvatarFrameRewardLabel(frameId: string | undefined): string {
  return `${getFrameDef(normalizeAvatarFrameId(frameId)).label} Frame`
}

/**
 * Routes generated avatar-frame rewards into the account-level cosmetics store.
 * Brand defaults to current selected brand for global claim flows.
 */
export function routeCosmeticRewards(
  rewards: ReadonlyArray<CosmeticRewardLike>,
  options: RouteCosmeticRewardsOptions = {},
): number {
  const frameRewards = rewards.filter((reward) => reward.type === 'AVATAR_FRAME' || reward.type === 'avatar_frame')
  if (frameRewards.length === 0) return 0

  const brandId = options.brandId ?? useBrandStore.getState().activeBrandId
  const { noteSeriesFacts } = useCosmeticsStore.getState()

  for (const reward of frameRewards) {
    noteSeriesFacts(brandId, factsForAvatarFrame(normalizeAvatarFrameId(reward.frameId)))
  }

  return frameRewards.length
}
