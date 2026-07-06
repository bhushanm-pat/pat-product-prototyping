import type { PackType } from '@/shared/gamification/cardCollections'

export type SharedBrandId = 'playfame' | 'megabonanza' | 'jackpota' | 'spindoo' | 'ace'
export type SharedPackType = PackType
export type SharedAvatarFrameId = 'finisher' | 'top10' | 'champion'
export type SharedAvatarId =
  'ginger-laughing-00001' | 'guy-grin-00001' | 'alien-inlove-00002' | 'ginger-inlove-00001' | 'guy-laughing-00001'

export type AchievementFamily = 'identity' | 'collections' | 'cosmetics' | 'events' | 'habits' | 'session'
export type AchievementTone = 'primary' | 'secondary' | 'success' | 'warning'
export type AchievementVisualStyle = 'emblem' | 'album' | 'cosmetic' | 'event' | 'ritual' | 'session'
export type AchievementProgressKind = 'count' | 'ratio'
export type AchievementState = 'locked' | 'in_progress' | 'unlocked'

export type AchievementId =
  | 'identity.nickname'
  | 'identity.avatar'
  | 'collections.pack-ready'
  | 'collections.album-progress'
  | 'cosmetics.series-frame'
  | 'events.series-rank'
  | 'events.lucky-strike'
  | 'habits.return-ticket'
  | 'session.play-pace'

export interface AchievementReward {
  type: 'profile_badge' | 'card_pack' | 'avatar_frame' | 'avatar'
  label: string
  packType?: SharedPackType
  frameId?: SharedAvatarFrameId
  avatarId?: SharedAvatarId
}

export const SHARED_AVATAR_FRAME_OPTIONS: readonly { value: SharedAvatarFrameId; label: string }[] = [
  { value: 'finisher', label: 'Series Finisher' },
  { value: 'top10', label: 'Top 10' },
  { value: 'champion', label: 'Series Champion' },
]

const SHARED_AVATAR_FRAME_ID_SET = new Set<string>(SHARED_AVATAR_FRAME_OPTIONS.map((option) => option.value))

/** Returns whether a runtime value is one of the shared avatar-frame reward ids. */
export function isSharedAvatarFrameId(value: unknown): value is SharedAvatarFrameId {
  return typeof value === 'string' && SHARED_AVATAR_FRAME_ID_SET.has(value)
}

export interface AchievementTier {
  tier: number
  label: string
  target: number
}

export interface AchievementFacts {
  nicknameSet: boolean
  avatarCustomized: boolean
  collectionOwned: number
  collectionTotal: number
  queuedPacks: number
  activePackReady: boolean
  unlockedFrameCount: number
  equippedFrame: boolean
  seriesBankedResult: boolean
  seriesBestRank: number | null
  returnTicketPlanned: boolean
  returnTicketFulfilled: boolean
  playPaceUniqueGames: number
  /** Highest Lucky Drop multiplier struck (0 = none yet). */
  luckyDropBestMultiplier: number
  /** Total Lucky Drop strikes this session. */
  luckyDropStrikeCount: number
}

export interface AchievementDefinition {
  id: AchievementId
  family: AchievementFamily
  tone: AchievementTone
  visualStyle: AchievementVisualStyle
  title: string
  description: string
  rule: string
  progressKind: AchievementProgressKind
  target: number
  tiers?: AchievementTier[]
  reward: AchievementReward
  supportedBrands: ReadonlyArray<SharedBrandId>
  getValue: (facts: AchievementFacts) => number
  formatProgress: (facts: AchievementFacts, evaluation: AchievementEvaluation) => string
}

export type AchievementRuleKey =
  | 'nickname_set'
  | 'avatar_customized_or_frame'
  | 'pack_ready'
  | 'collection_ratio'
  | 'unlocked_frame_count'
  | 'series_rank'
  | 'return_ticket'
  | 'play_pace_unique_games'
  | 'lucky_drop_best_multiplier'

export interface AchievementConfig extends Omit<AchievementDefinition, 'getValue' | 'formatProgress'> {
  ruleKey: AchievementRuleKey
}

export interface AchievementEvaluation {
  definition: AchievementDefinition
  value: number
  target: number
  progress: number
  state: AchievementState
  earnedTier: number
  nextTier: AchievementTier | null
}

/**
 * The four prototype target brands for gamification surfaces — never PlayFame.
 *
 * Single source of truth for "the prototype casino brands" across the shared
 * gamification domain. `profileIdentity.ts` re-exports this; app-side gating
 * (`src/app/data/prototypes/targetBrands.ts`) derives its own `BrandId`-typed
 * list and set from this constant so the brand set can never silently diverge.
 */
export const GAMIFICATION_TARGET_BRANDS: ReadonlyArray<SharedBrandId> = ['megabonanza', 'jackpota', 'spindoo', 'ace']

function countProgress(value: number, target: number): number {
  if (target <= 0) return 0
  return Math.max(0, Math.min(1, value / target))
}

function collectionRatio(facts: AchievementFacts): number {
  if (facts.collectionTotal <= 0) return 0
  return facts.collectionOwned / facts.collectionTotal
}

function seriesRankScore(bestRank: number | null): number {
  if (bestRank === null) return 0
  if (bestRank === 1) return 3
  if (bestRank <= 3) return 2
  if (bestRank <= 10) return 1
  return 0
}

interface AchievementRuntimeRule {
  getValue: AchievementDefinition['getValue']
  formatProgress: AchievementDefinition['formatProgress']
}

const ACHIEVEMENT_RULES: Record<AchievementRuleKey, AchievementRuntimeRule> = {
  nickname_set: {
    getValue: (facts) => (facts.nicknameSet ? 1 : 0),
    formatProgress: (_facts, evaluation) => `${String(Math.round(evaluation.value))}/1 saved`,
  },
  avatar_customized_or_frame: {
    getValue: (facts) => (facts.avatarCustomized || facts.equippedFrame ? 1 : 0),
    formatProgress: (_facts, evaluation) => `${String(Math.round(evaluation.value))}/1 set`,
  },
  pack_ready: {
    getValue: (facts) => facts.queuedPacks,
    formatProgress: (facts) => `${String(facts.queuedPacks)} packs stacked`,
  },
  collection_ratio: {
    getValue: collectionRatio,
    formatProgress: (facts) => `${String(facts.collectionOwned)}/${String(facts.collectionTotal)} cards`,
  },
  unlocked_frame_count: {
    getValue: (facts) => facts.unlockedFrameCount,
    formatProgress: (_facts, evaluation) =>
      evaluation.value <= 1 ? `${String(Math.round(evaluation.value))}/1 frame` : `${String(evaluation.value)} frames`,
  },
  series_rank: {
    getValue: (facts) => Math.max(facts.seriesBankedResult ? 1 : 0, seriesRankScore(facts.seriesBestRank)),
    formatProgress: (facts, evaluation) =>
      facts.seriesBestRank === null
        ? `${String(Math.round(evaluation.value))}/3 milestones`
        : `Best rank ${String(facts.seriesBestRank)}`,
  },
  return_ticket: {
    getValue: (facts) => (facts.returnTicketFulfilled ? 2 : facts.returnTicketPlanned ? 1 : 0),
    formatProgress: (_facts, evaluation) =>
      evaluation.value >= 2 ? 'Ticket completed' : `${String(Math.round(evaluation.value))}/2 steps`,
  },
  play_pace_unique_games: {
    getValue: (facts) => facts.playPaceUniqueGames,
    formatProgress: (_facts, evaluation) => `${String(Math.round(evaluation.value))}/3 games`,
  },
  lucky_drop_best_multiplier: {
    getValue: (facts) => facts.luckyDropBestMultiplier,
    // The ladder is luck-gated, never grindable — copy states the truth
    // (best strike + count) instead of implying fractional progress.
    formatProgress: (facts) =>
      facts.luckyDropBestMultiplier <= 0
        ? 'No strikes yet'
        : `Best strike \u00d7${String(facts.luckyDropBestMultiplier)} \u00b7 ${String(facts.luckyDropStrikeCount)} ${
            facts.luckyDropStrikeCount === 1 ? 'strike' : 'strikes'
          }`,
  },
}

/** Serializable achievement config metadata consumed by runtime and backoffice. */
export const ACHIEVEMENT_CONFIGS: readonly AchievementConfig[] = [
  {
    id: 'identity.nickname',
    ruleKey: 'nickname_set',
    family: 'identity',
    tone: 'primary',
    visualStyle: 'emblem',
    title: 'Trail Name',
    description: 'Your profile carries a saved MegaBonanza trail name.',
    rule: 'Save a profile name.',
    progressKind: 'count',
    target: 1,
    reward: { type: 'profile_badge', label: 'Name badge' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'identity.avatar',
    ruleKey: 'avatar_customized_or_frame',
    family: 'identity',
    tone: 'secondary',
    visualStyle: 'cosmetic',
    title: 'Custom Rider',
    description: 'Your profile has a chosen avatar or earned frame.',
    rule: 'Choose an avatar or equip a frame.',
    progressKind: 'count',
    target: 1,
    reward: { type: 'profile_badge', label: 'Rider badge' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'collections.pack-ready',
    ruleKey: 'pack_ready',
    family: 'collections',
    tone: 'warning',
    visualStyle: 'album',
    title: 'Treasure Hoarder',
    description: 'A stocked chest of card packs is waiting on your account.',
    rule: 'Stack five card packs at once.',
    progressKind: 'count',
    target: 5,
    reward: { type: 'profile_badge', label: 'Chest badge' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'collections.album-progress',
    ruleKey: 'collection_ratio',
    family: 'collections',
    tone: 'success',
    visualStyle: 'album',
    title: 'Frontier Collector',
    description: 'Your album progress is strong enough to show on your profile.',
    rule: 'Collect cards in the active album.',
    progressKind: 'ratio',
    target: 0.6,
    tiers: [
      { tier: 1, label: 'Scout', target: 0.15 },
      { tier: 2, label: 'Collector', target: 0.35 },
      { tier: 3, label: 'Frontier Set', target: 0.6 },
    ],
    reward: { type: 'card_pack', label: 'Gold pack route', packType: 'gold' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'cosmetics.series-frame',
    ruleKey: 'unlocked_frame_count',
    family: 'cosmetics',
    tone: 'secondary',
    visualStyle: 'cosmetic',
    title: 'Gilded Frame',
    description: 'Earned avatar frames are recognized by the achievement system.',
    rule: 'Unlock a Style Series frame.',
    progressKind: 'count',
    target: 1,
    reward: { type: 'avatar_frame', label: 'Series Finisher frame', frameId: 'finisher' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'events.series-rank',
    ruleKey: 'series_rank',
    family: 'events',
    tone: 'primary',
    visualStyle: 'event',
    title: 'Series Sharpshooter',
    description: 'Style Series outcomes contribute to durable achievement status.',
    rule: 'Bank a Style Series result, then climb the final ladder.',
    progressKind: 'count',
    target: 3,
    tiers: [
      { tier: 1, label: 'Banked', target: 1 },
      { tier: 2, label: 'Top 3', target: 2 },
      { tier: 3, label: 'Winner', target: 3 },
    ],
    reward: { type: 'profile_badge', label: 'Series badge' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'events.lucky-strike',
    ruleKey: 'lucky_drop_best_multiplier',
    family: 'events',
    tone: 'warning',
    visualStyle: 'event',
    title: 'Lucky Strike',
    description: 'Your best Lucky Drop strike lives on your profile.',
    rule: 'Strike a Lucky Drop on a Gold Coin package, then chase a bigger multiplier.',
    progressKind: 'count',
    target: 2,
    tiers: [
      { tier: 1, label: 'Lucky Strike', target: 2 },
      { tier: 2, label: 'Big Strike', target: 3 },
      { tier: 3, label: 'Mega Strike', target: 5 },
    ],
    reward: { type: 'card_pack', label: 'Gold pack', packType: 'gold' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'habits.return-ticket',
    ruleKey: 'return_ticket',
    family: 'habits',
    tone: 'primary',
    visualStyle: 'ritual',
    title: 'Comeback Rider',
    description: 'Your next-visit plan contributes to durable profile progress.',
    rule: 'Plan a Return Ticket, then start from it on the next local day.',
    progressKind: 'count',
    target: 2,
    tiers: [
      { tier: 1, label: 'Planned', target: 1 },
      { tier: 2, label: 'Returned', target: 2 },
    ],
    reward: { type: 'profile_badge', label: 'Comeback badge' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
  {
    id: 'session.play-pace',
    ruleKey: 'play_pace_unique_games',
    family: 'session',
    tone: 'warning',
    visualStyle: 'session',
    title: 'Trailblazer',
    description: 'Current-visit Play Pace facts can become non-pressure achievement progress.',
    rule: 'Visit three distinct games in the current session.',
    progressKind: 'count',
    target: 3,
    tiers: [
      { tier: 1, label: 'First game', target: 1 },
      { tier: 2, label: 'Second game', target: 2 },
      { tier: 3, label: 'Third game', target: 3 },
    ],
    reward: { type: 'avatar', label: 'Guy Grin avatar', avatarId: 'guy-grin-00001' },
    supportedBrands: GAMIFICATION_TARGET_BRANDS,
  },
]

function toAchievementDefinition(config: AchievementConfig): AchievementDefinition {
  const rule = ACHIEVEMENT_RULES[config.ruleKey]
  return {
    id: config.id,
    family: config.family,
    tone: config.tone,
    visualStyle: config.visualStyle,
    title: config.title,
    description: config.description,
    rule: config.rule,
    progressKind: config.progressKind,
    target: config.target,
    tiers: config.tiers,
    reward: config.reward,
    supportedBrands: config.supportedBrands,
    getValue: rule.getValue,
    formatProgress: rule.formatProgress,
  }
}

/** Runtime achievement definitions with evaluator functions attached. */
export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = ACHIEVEMENT_CONFIGS.map(toAchievementDefinition)

/**
 * Returns whether the shared achievement suite is enabled for a brand.
 */
export function isAchievementSupportedBrand(brandId: SharedBrandId): boolean {
  return GAMIFICATION_TARGET_BRANDS.includes(brandId)
}

/**
 * Returns achievement definitions available to a brand.
 */
export function getAchievementDefinitionsForBrand(brandId: SharedBrandId): AchievementDefinition[] {
  return ACHIEVEMENT_DEFINITIONS.filter((definition) => definition.supportedBrands.includes(brandId))
}

/**
 * Evaluates one achievement definition against current facts.
 */
export function evaluateAchievement(definition: AchievementDefinition, facts: AchievementFacts): AchievementEvaluation {
  const value = Math.max(0, definition.getValue(facts))
  const tiers = definition.tiers ?? []
  const earnedTier = tiers.filter((tier) => value >= tier.target).at(-1)?.tier ?? (value >= definition.target ? 1 : 0)
  const nextTier = tiers.find((tier) => value < tier.target) ?? null
  const target = nextTier?.target ?? definition.target
  const progress = countProgress(value, target)
  const state: AchievementState = earnedTier > 0 ? 'unlocked' : value > 0 ? 'in_progress' : 'locked'

  return {
    definition,
    value,
    target,
    progress,
    state,
    earnedTier,
    nextTier,
  }
}

/**
 * Evaluates all enabled achievements for a brand.
 */
export function evaluateAchievements(brandId: SharedBrandId, facts: AchievementFacts): AchievementEvaluation[] {
  return getAchievementDefinitionsForBrand(brandId).map((definition) => evaluateAchievement(definition, facts))
}
