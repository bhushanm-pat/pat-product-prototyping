import type { BrandId } from '@/app/brands'
import type { AchievementEvaluation, AchievementFacts, AchievementId } from '@/shared/gamification/achievements'

export const PROFILE_SHOWCASE_SUPPORTED_BRANDS = ['jackpota', 'megabonanza', 'spindoo', 'ace'] as const

export type ProfileShowcaseSupportedBrandId = (typeof PROFILE_SHOWCASE_SUPPORTED_BRANDS)[number]
export type ProfileShowcaseId =
  'album-builder' | 'pack-opener' | 'series-regular' | 'return-planner' | 'pace-explorer' | 'avatar-set'

export type ProfileShowcaseCtaTarget = 'albums' | 'packs' | 'style-series' | 'return-ticket' | 'games' | 'frame'

export interface ProfileShowcaseDefinition {
  id: ProfileShowcaseId
  achievementId: AchievementId
  title: string
  shortTitle: string
  description: string
  ctaTarget: ProfileShowcaseCtaTarget
  ctaLabel: string
  priority: number
}

export interface ProfileShowcaseOptionView extends ProfileShowcaseDefinition {
  metricValue: string
  metricLabel: string
  progressPercent: number
  stateLabel: string
  score: number
  evaluation: AchievementEvaluation | null
}

export interface ProfileShowcaseViewModel {
  brandId: ProfileShowcaseSupportedBrandId
  artSrc: string
  selected: ProfileShowcaseOptionView
  options: ProfileShowcaseOptionView[]
}

type ProfileShowcaseMetric = Pick<
  ProfileShowcaseOptionView,
  'metricValue' | 'metricLabel' | 'progressPercent' | 'stateLabel' | 'score'
>

const PROFILE_SHOWCASE_ART: Partial<Record<ProfileShowcaseSupportedBrandId, string>> = {
  jackpota: '/assets/images/prototypes/profile-showcase/profile-showcase-jackpota.png',
  megabonanza: '/assets/images/prototypes/profile-showcase/profile-showcase-megabonanza.png',
}

export const PROFILE_SHOWCASE_OPTIONS: readonly ProfileShowcaseDefinition[] = [
  {
    id: 'album-builder',
    achievementId: 'collections.album-progress',
    title: 'Frontier Collector',
    shortTitle: 'Collector',
    description: 'Make your collection progress the face of this profile.',
    ctaTarget: 'albums',
    ctaLabel: 'Open album',
    priority: 10,
  },
  {
    id: 'pack-opener',
    achievementId: 'collections.pack-ready',
    title: 'Treasure Hoarder',
    shortTitle: 'Treasure',
    description: 'Show stacked pack momentum as a profile trophy.',
    ctaTarget: 'packs',
    ctaLabel: 'Open pack',
    priority: 20,
  },
  {
    id: 'series-regular',
    achievementId: 'events.series-rank',
    title: 'Series Sharpshooter',
    shortTitle: 'Series',
    description: 'Feature Style Series progress as your profile identity.',
    ctaTarget: 'style-series',
    ctaLabel: 'Open series',
    priority: 30,
  },
  {
    id: 'return-planner',
    achievementId: 'habits.return-ticket',
    title: 'Comeback Rider',
    shortTitle: 'Return',
    description: 'Pin your next-visit plan without adding pressure.',
    ctaTarget: 'return-ticket',
    ctaLabel: 'Plan return',
    priority: 40,
  },
  {
    id: 'pace-explorer',
    achievementId: 'session.play-pace',
    title: 'Trailblazer',
    shortTitle: 'Trail',
    description: 'Turn broad game discovery into profile progress.',
    ctaTarget: 'games',
    ctaLabel: 'Browse games',
    priority: 50,
  },
  {
    id: 'avatar-set',
    achievementId: 'identity.avatar',
    title: 'Custom Rider',
    shortTitle: 'Rider',
    description: 'Lead with avatar and frame ownership.',
    ctaTarget: 'frame',
    ctaLabel: 'Pick frame',
    priority: 60,
  },
]

const PROFILE_SHOWCASE_ID_SET = new Set<ProfileShowcaseId>(PROFILE_SHOWCASE_OPTIONS.map((option) => option.id))

/** Returns whether profile showcase is enabled for a brand. */
export function isProfileShowcaseSupportedBrand(brandId: BrandId): brandId is ProfileShowcaseSupportedBrandId {
  return PROFILE_SHOWCASE_SUPPORTED_BRANDS.includes(brandId as ProfileShowcaseSupportedBrandId)
}

/** Returns whether a runtime value is a known profile-showcase option id. */
export function isProfileShowcaseId(value: unknown): value is ProfileShowcaseId {
  return typeof value === 'string' && PROFILE_SHOWCASE_ID_SET.has(value as ProfileShowcaseId)
}

/** Returns showcase definitions for supported brands. */
export function getProfileShowcaseOptions(brandId: BrandId): ProfileShowcaseDefinition[] {
  return isProfileShowcaseSupportedBrand(brandId) ? [...PROFILE_SHOWCASE_OPTIONS] : []
}

/** Resolves the best default showcase option from current cross-feature facts. */
export function resolveDefaultProfileShowcaseId(
  brandId: BrandId,
  facts: AchievementFacts,
  evaluations: ReadonlyArray<AchievementEvaluation>,
): ProfileShowcaseId | null {
  const options = buildProfileShowcaseOptionViews(brandId, facts, evaluations)
  if (options.length === 0) return null

  return [...options].sort((a, b) => b.score - a.score || a.priority - b.priority)[0]?.id ?? null
}

/** Builds a brand-specific profile-showcase view model from current facts. */
export function buildProfileShowcaseViewModel(
  brandId: BrandId,
  facts: AchievementFacts,
  evaluations: ReadonlyArray<AchievementEvaluation>,
  selectedId?: ProfileShowcaseId | null,
): ProfileShowcaseViewModel | null {
  if (!isProfileShowcaseSupportedBrand(brandId)) return null

  const options = buildProfileShowcaseOptionViews(brandId, facts, evaluations)
  const defaultId = resolveDefaultProfileShowcaseId(brandId, facts, evaluations)
  const selected =
    options.find((option) => option.id === selectedId) ?? options.find((option) => option.id === defaultId)
  if (!selected) return null

  return {
    brandId,
    artSrc: PROFILE_SHOWCASE_ART[brandId] ?? '',
    selected,
    options,
  }
}

function buildProfileShowcaseOptionViews(
  brandId: BrandId,
  facts: AchievementFacts,
  evaluations: ReadonlyArray<AchievementEvaluation>,
): ProfileShowcaseOptionView[] {
  if (!isProfileShowcaseSupportedBrand(brandId)) return []

  const evaluationsById = new Map(evaluations.map((evaluation) => [evaluation.definition.id, evaluation]))
  return PROFILE_SHOWCASE_OPTIONS.map((definition) => {
    const evaluation = evaluationsById.get(definition.achievementId) ?? null
    return {
      ...definition,
      ...getMetricForShowcase(definition.id, facts, evaluation),
      evaluation,
    }
  })
}

function getMetricForShowcase(
  id: ProfileShowcaseId,
  facts: AchievementFacts,
  evaluation: AchievementEvaluation | null,
): ProfileShowcaseMetric {
  const builders: Record<ProfileShowcaseId, () => ProfileShowcaseMetric> = {
    'album-builder': () => getAlbumMetric(facts, evaluation),
    'pack-opener': () => getPackMetric(facts),
    'series-regular': () => getSeriesMetric(facts, evaluation),
    'return-planner': () => getReturnMetric(facts),
    'pace-explorer': () => getPaceMetric(facts, evaluation),
    'avatar-set': () => getAvatarMetric(facts, evaluation),
  }

  return builders[id]()
}

function getAlbumMetric(facts: AchievementFacts, evaluation: AchievementEvaluation | null): ProfileShowcaseMetric {
  const ratio = facts.collectionTotal > 0 ? facts.collectionOwned / facts.collectionTotal : 0
  return {
    metricValue: `${String(Math.round(ratio * 100))}%`,
    metricLabel: `${String(facts.collectionOwned)}/${String(facts.collectionTotal)} cards`,
    progressPercent: toPercent(ratio),
    stateLabel: getStateLabel(ratio, evaluation),
    score: ratio,
  }
}

function getPackMetric(facts: AchievementFacts): ProfileShowcaseMetric {
  const packCount = facts.queuedPacks
  const ready = packCount > 0
  return {
    metricValue: String(packCount),
    metricLabel: ready ? 'packs ready' : 'no pack ready',
    progressPercent: ready ? 100 : 0,
    stateLabel: ready ? 'Ready' : 'Build',
    score: ready ? 1 : 0,
  }
}

function getSeriesMetric(facts: AchievementFacts, evaluation: AchievementEvaluation | null): ProfileShowcaseMetric {
  const score = getSeriesScore(facts)
  return {
    metricValue: facts.seriesBestRank === null ? String(facts.unlockedFrameCount) : `#${String(facts.seriesBestRank)}`,
    metricLabel: facts.seriesBestRank === null ? 'frames unlocked' : 'best rank',
    progressPercent: toPercent(score),
    stateLabel: getStateLabel(score, evaluation),
    score,
  }
}

function getReturnMetric(facts: AchievementFacts): ProfileShowcaseMetric {
  const score = getReturnScore(facts)
  return {
    metricValue: getReturnMetricValue(facts),
    metricLabel: getReturnMetricLabel(facts),
    progressPercent: toPercent(score),
    stateLabel: getReturnStateLabel(facts),
    score,
  }
}

function getReturnScore(facts: AchievementFacts): number {
  if (facts.returnTicketFulfilled) return 1
  if (facts.returnTicketPlanned) return 0.5
  return 0
}

function getReturnMetricValue(facts: AchievementFacts): string {
  if (facts.returnTicketFulfilled) return 'Returned'
  if (facts.returnTicketPlanned) return 'Planned'
  return 'Open'
}

function getReturnMetricLabel(facts: AchievementFacts): string {
  if (facts.returnTicketFulfilled) return 'ticket completed'
  if (facts.returnTicketPlanned) return 'ticket saved'
  return 'ticket slot'
}

function getReturnStateLabel(facts: AchievementFacts): string {
  if (facts.returnTicketFulfilled) return 'Returned'
  if (facts.returnTicketPlanned) return 'Planned'
  return 'Build'
}

function getPaceMetric(facts: AchievementFacts, evaluation: AchievementEvaluation | null): ProfileShowcaseMetric {
  const progress = Math.min(facts.playPaceUniqueGames / 3, 1)
  return {
    metricValue: `${String(Math.min(facts.playPaceUniqueGames, 3))}/3`,
    metricLabel: 'games this visit',
    progressPercent: toPercent(progress),
    stateLabel: getStateLabel(progress, evaluation),
    score: progress,
  }
}

function getAvatarMetric(facts: AchievementFacts, evaluation: AchievementEvaluation | null): ProfileShowcaseMetric {
  const avatarScore = getAvatarScore(facts)
  return {
    metricValue: String(facts.unlockedFrameCount),
    metricLabel: facts.unlockedFrameCount === 1 ? 'frame unlocked' : 'frames unlocked',
    progressPercent: toPercent(avatarScore),
    stateLabel: facts.equippedFrame ? 'Equipped' : getStateLabel(avatarScore, evaluation),
    score: avatarScore,
  }
}

function getAvatarScore(facts: AchievementFacts): number {
  if (facts.equippedFrame) return 1
  if (facts.unlockedFrameCount > 0) return 0.7
  if (facts.avatarCustomized) return 0.55
  return 0
}

function getSeriesScore(facts: AchievementFacts): number {
  if (facts.seriesBestRank === 1) return 1
  if (facts.seriesBestRank !== null && facts.seriesBestRank <= 3) return 0.84
  if (facts.seriesBestRank !== null && facts.seriesBestRank <= 10) return 0.66
  if (facts.seriesBankedResult) return 0.5
  if (facts.unlockedFrameCount > 0) return 0.35
  return 0
}

function getStateLabel(score: number, evaluation: AchievementEvaluation | null): string {
  if (evaluation?.state === 'unlocked' || score >= 1) return 'Earned'
  if (score > 0) return 'Building'
  return 'Build'
}

function toPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value * 100)))
}
