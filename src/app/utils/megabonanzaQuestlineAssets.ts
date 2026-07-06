import type { BrandId } from '@/app/brands'
import type { QuestlineOverallStatus } from '@/app/types/questline'

type MegaBonanzaQuestlineHeaderKind = 'list' | 'sequential' | 'simple'

const MEGABONANZA_QUESTLINE_IMAGE_BASE =
  'https://storage.googleapis.com/www.megabonanza.com/megabonanza-images/quest-lines'

const MEGABONANZA_LOCAL_QUESTLINE_IMAGE_BASE = '/assets/images/megabonanza/questlines'

function productionQuestlineAsset(fileName: string): string {
  return `${MEGABONANZA_QUESTLINE_IMAGE_BASE}/${fileName}`
}

const MEGABONANZA_HEADER_BY_KIND: Record<MegaBonanzaQuestlineHeaderKind, string> = {
  list: productionQuestlineAsset('daily_quests.png'),
  sequential: `${MEGABONANZA_LOCAL_QUESTLINE_IMAGE_BASE}/sequential-header.png`,
  simple: productionQuestlineAsset('break_the_piggy.png'),
}

interface ResolveMegaBonanzaQuestlineHeaderArgs {
  brandId: BrandId
  kind: MegaBonanzaQuestlineHeaderKind
  headerImageUrl: string
  completedHeaderUrl?: string
  listHeaderImageUrlUserLost?: string
  overallStatus?: QuestlineOverallStatus
}

function resolveFallbackHeaderImage({
  headerImageUrl,
  completedHeaderUrl,
  listHeaderImageUrlUserLost,
  overallStatus,
}: Omit<ResolveMegaBonanzaQuestlineHeaderArgs, 'brandId' | 'kind'>): string {
  if (overallStatus === 'completed' && completedHeaderUrl) return completedHeaderUrl
  if (overallStatus === 'failed' && listHeaderImageUrlUserLost) return listHeaderImageUrlUserLost
  return headerImageUrl
}

/**
 * Resolves production MegaBonanza questline header art while preserving other brand presets.
 */
export function resolveMegaBonanzaQuestlineHeaderImage(args: ResolveMegaBonanzaQuestlineHeaderArgs): string {
  const fallbackHeaderImage = resolveFallbackHeaderImage(args)

  if (args.brandId !== 'megabonanza') return fallbackHeaderImage
  if (args.overallStatus === 'completed') {
    return args.kind === 'sequential'
      ? `${MEGABONANZA_LOCAL_QUESTLINE_IMAGE_BASE}/sequential-header-completed.png`
      : productionQuestlineAsset('quest_claimed.svg')
  }
  if (args.overallStatus === 'failed') {
    return args.kind === 'sequential'
      ? `${MEGABONANZA_LOCAL_QUESTLINE_IMAGE_BASE}/sequential-header-failed.png`
      : productionQuestlineAsset('sad_piggy.png')
  }

  return MEGABONANZA_HEADER_BY_KIND[args.kind]
}

/**
 * Resolves the MegaBonanza locked-quest badge art; other brands keep their text label.
 */
export function resolveMegaBonanzaQuestlineLockedBadge(brandId: BrandId): string | null {
  if (brandId !== 'megabonanza') return null
  return `${MEGABONANZA_LOCAL_QUESTLINE_IMAGE_BASE}/quest-locked-badge.png`
}
