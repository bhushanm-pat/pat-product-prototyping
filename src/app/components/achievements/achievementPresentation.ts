import type { BrandId } from '@/app/brands'
import type { AchievementEvaluation, AchievementFacts, AchievementId } from '@/shared/gamification/achievements'

const ACHIEVEMENT_BADGE_SRC: Record<AchievementId, string> = {
  'identity.nickname': '/assets/images/megabonanza/achievements/badge-known-name.png',
  'identity.avatar': '/assets/images/megabonanza/achievements/badge-avatar-set.png',
  'collections.pack-ready': '/assets/images/megabonanza/achievements/badge-pack-ready.png',
  'collections.album-progress': '/assets/images/megabonanza/achievements/badge-album-builder.png',
  'cosmetics.series-frame': '/assets/images/megabonanza/achievements/badge-frame-earned.png',
  'events.series-rank': '/assets/images/megabonanza/achievements/badge-series-regular.png',
  'events.lucky-strike': '/assets/images/megabonanza/achievements/badge-lucky-strike.png',
  'habits.return-ticket': '/assets/images/megabonanza/achievements/badge-return-ticket.png',
  'session.play-pace': '/assets/images/megabonanza/achievements/badge-pace-explorer.png',
}

const BRAND_ACHIEVEMENT_BADGE_SRC: Partial<Record<BrandId, Record<AchievementId, string>>> = {
  megabonanza: ACHIEVEMENT_BADGE_SRC,
}

const ACHIEVEMENT_BRAG_RANK: Record<AchievementId, number> = {
  'events.series-rank': 0,
  'events.lucky-strike': 1,
  'collections.album-progress': 2,
  'collections.pack-ready': 3,
  'habits.return-ticket': 4,
  'session.play-pace': 5,
  'cosmetics.series-frame': 6,
  'identity.avatar': 7,
  'identity.nickname': 8,
}

const ASPIRATIONAL_LOCKED_BADGES = new Set<AchievementId>([
  'events.series-rank',
  'events.lucky-strike',
  'habits.return-ticket',
  'session.play-pace',
])

const ZERO_PROGRESS_HINTS: Partial<Record<AchievementId, string>> = {
  'collections.pack-ready': 'Stack five packs',
  'cosmetics.series-frame': 'Earn a frame',
  'events.series-rank': 'Bank a series run',
  'events.lucky-strike': 'Strike a Lucky Drop',
  'habits.return-ticket': 'Plan a comeback',
  'session.play-pace': 'Visit three games',
  'identity.avatar': 'Pick an avatar',
  'identity.nickname': 'Save a name',
}

const BRAND_BRAG_LINES: Partial<Record<BrandId, Partial<Record<AchievementId, string>>>> = {
  megabonanza: {
    'collections.album-progress': 'Gold Rush Scout',
    'collections.pack-ready': 'Chest Master tier',
    'cosmetics.series-frame': 'Earned frame status',
    'events.series-rank': 'Style Series status',
    'habits.return-ticket': 'Comeback plan saved',
    'session.play-pace': 'Three-game trail mapped',
    'identity.avatar': 'Custom rider identity',
    'identity.nickname': 'Trail name claimed',
  },
}

function achievementDisplayRank(evaluation: AchievementEvaluation): number {
  if (evaluation.state === 'unlocked') return 0
  if (evaluation.state === 'in_progress') return 1
  return 2
}

function progressLabel(facts: AchievementFacts, evaluation: AchievementEvaluation): string {
  if (evaluation.state === 'unlocked' && evaluation.value <= 0) return 'Earned'
  return evaluation.definition.formatProgress(facts, evaluation)
}

function readableProgressLabel(facts: AchievementFacts, evaluation: AchievementEvaluation): string {
  const rawLabel = progressLabel(facts, evaluation)
  const slashMatch = rawLabel.match(/^(\d+)\/(\d+)\s*(.*)$/)
  if (!slashMatch) return rawLabel

  const value = slashMatch[1] ?? '0'
  const target = slashMatch[2] ?? '0'
  const suffix = slashMatch[3] ?? ''
  return `${value} of ${target}${suffix ? ` ${suffix}` : ''}`
}

/** Returns brand-specific badge art, when a brand has custom achievement assets. */
export function getBadgeSrc(brandId: BrandId, achievementId: AchievementId): string | null {
  return BRAND_ACHIEVEMENT_BADGE_SRC[brandId]?.[achievementId] ?? null
}

/** Sorts profile badges by brag value, then state, then progress. */
export function achievementSortRank(evaluation: AchievementEvaluation): number {
  return achievementDisplayRank(evaluation) * 100 + ACHIEVEMENT_BRAG_RANK[evaluation.definition.id]
}

/** Keeps setup/admin badges out of the first modal view until they matter. */
export function shouldShowInPanel(evaluation: AchievementEvaluation, featuredId: AchievementId | undefined): boolean {
  if (evaluation.definition.id === featuredId) return false
  if (evaluation.state !== 'locked') return true
  if (evaluation.value > 0) return true
  return ASPIRATIONAL_LOCKED_BADGES.has(evaluation.definition.id)
}

/** Returns concise player-facing badge copy for cards and modal rows. */
export function displayProgressLabel(
  brandId: BrandId,
  facts: AchievementFacts,
  evaluation: AchievementEvaluation,
): string {
  const bragLine = BRAND_BRAG_LINES[brandId]?.[evaluation.definition.id]
  if (evaluation.state === 'unlocked' && bragLine) return bragLine

  if (evaluation.state === 'locked' && evaluation.value <= 0) {
    return ZERO_PROGRESS_HINTS[evaluation.definition.id] ?? readableProgressLabel(facts, evaluation)
  }

  return readableProgressLabel(facts, evaluation)
}
