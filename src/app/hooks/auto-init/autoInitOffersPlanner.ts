import { PRESET_IDS } from '@/app/data/presets'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import { calculatePhase } from '@/app/questline-simulator/utils/calculatePhase'
import type { ActiveRandomReward, RandomRewardTheme } from '@/app/randomreward-simulator/types'
import { coalesce } from '@/shared/utils/guards'

export const RANDOM_REWARD_PRESETS = [
  { id: 'preset-default', theme: 'default' },
  { id: 'preset-loyalty', theme: 'loyalty_wheel' },
  { id: 'preset-birthday', theme: 'playfame_birthday' },
  { id: 'preset-figma', theme: 'figma_wheel' },
] as const satisfies readonly { id: string; theme: RandomRewardTheme }[]

export const QUESTLINE_PRESET_IDS = [
  PRESET_IDS.simpleQuest,
  PRESET_IDS.questline,
  PRESET_IDS.sequentialSlimQuest,
  PRESET_IDS.figmaQuest,
] as const

export const CHAIN_OFFER_PRESET_IDS = [
  PRESET_IDS.chainOffer,
  PRESET_IDS.figmaChainOffer,
  PRESET_IDS.figmaChainOfferJackpota,
] as const

export type QuestlinePresetId = (typeof QUESTLINE_PRESET_IDS)[number]
export type ChainOfferPresetId = (typeof CHAIN_OFFER_PRESET_IDS)[number]
export type RandomRewardPreset = (typeof RANDOM_REWARD_PRESETS)[number]
export type RandomRewardPresetId = RandomRewardPreset['id']

export interface InitRegistrySnapshot<TItem> {
  hasInitialized: boolean
  userClearedAll: boolean
  items: ReadonlyMap<string, TItem>
}

export interface InitSnapshot {
  visibleIconCount: number
  nowMs: number
  chain: InitRegistrySnapshot<ActiveChainOffer>
  questline: InitRegistrySnapshot<ActiveQuestline>
  randomReward: InitRegistrySnapshot<ActiveRandomReward>
}

export interface InitPlan {
  shouldResetRegistries: boolean
  chainPresetIdsToCreate: ChainOfferPresetId[]
  chainShouldMarkInitialized: boolean
  questlinePresetIdsToCreate: QuestlinePresetId[]
  questlineShouldMarkInitialized: boolean
  randomRewardPresetIdsToCreate: RandomRewardPresetId[]
  randomRewardShouldMarkInitialized: boolean
}

function shouldMarkInitialized<TItem>(registry: InitRegistrySnapshot<TItem>, missingPresetCount: number): boolean {
  return !registry.userClearedAll && (!registry.hasInitialized || missingPresetCount > 0)
}

function isExpired(expiresAt: number, nowMs: number): boolean {
  return nowMs > expiresAt
}

function createFullPlan(shouldResetRegistries: boolean): InitPlan {
  return {
    shouldResetRegistries,
    chainPresetIdsToCreate: [...CHAIN_OFFER_PRESET_IDS],
    chainShouldMarkInitialized: true,
    questlinePresetIdsToCreate: [...QUESTLINE_PRESET_IDS],
    questlineShouldMarkInitialized: true,
    randomRewardPresetIdsToCreate: RANDOM_REWARD_PRESETS.map((preset) => preset.id),
    randomRewardShouldMarkInitialized: true,
  }
}

function getQuestlineEntryStatusAt(
  questline: ActiveQuestline,
  nowMs: number,
): 'completed' | 'expired' | 'in_progress' | 'unclaimed' {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    coalesce(questline.config.claimWindowMinutes, 0),
    nowMs,
  )
  const hasQuests = questline.quests.length > 0
  const hasUnclaimedQuestRewards = questline.quests.some((quest) => quest.status === 'unclaimed')
  const allQuestsClaimedForBonus = hasQuests && questline.quests.every((quest) => quest.status === 'completed')
  const hasUnclaimedBonusReward = allQuestsClaimedForBonus && !questline.bonusReward.claimed
  const hasUnclaimedRewards = hasUnclaimedQuestRewards || hasUnclaimedBonusReward
  const allRewardsClaimed = allQuestsClaimedForBonus && questline.bonusReward.claimed
  const hasCompletedQuests = questline.quests.some(
    (quest) => quest.status === 'unclaimed' || quest.status === 'completed',
  )
  const hasCompletedAnything = hasCompletedQuests || questline.bonusReward.claimed

  if (allRewardsClaimed && hasCompletedAnything) {
    return 'completed'
  }

  if (hasUnclaimedRewards && phase !== 'expired') {
    return 'unclaimed'
  }

  if (phase === 'expired') {
    return 'expired'
  }

  return 'in_progress'
}

function shouldShowQuestlineIconAt(questline: ActiveQuestline, showInactive: boolean, nowMs: number): boolean {
  if (showInactive) {
    return true
  }

  const status = getQuestlineEntryStatusAt(questline, nowMs)
  return status !== 'completed' && status !== 'expired'
}

function getMissingChainOfferPresetIds(
  registry: InitRegistrySnapshot<ActiveChainOffer>,
  nowMs: number,
): ChainOfferPresetId[] {
  if (registry.userClearedAll) return []

  return CHAIN_OFFER_PRESET_IDS.filter((presetId) => {
    const offer = registry.items.get(presetId)
    return !offer || offer.completed || isExpired(offer.expiresAt, nowMs)
  })
}

function hasUsableFigmaQuestline(questlines: ReadonlyMap<string, ActiveQuestline>, nowMs: number): boolean {
  return [...questlines.values()].some((questline) => {
    return questline.config.visualStyle === 'figma' && shouldShowQuestlineIconAt(questline, false, nowMs)
  })
}

function getMissingQuestlinePresetIds(
  registry: InitRegistrySnapshot<ActiveQuestline>,
  nowMs: number,
): QuestlinePresetId[] {
  if (registry.userClearedAll) return []

  const hasExistingFigmaQuestline = hasUsableFigmaQuestline(registry.items, nowMs)

  return QUESTLINE_PRESET_IDS.filter((presetId) => {
    const questline = registry.items.get(presetId)
    if (questline && shouldShowQuestlineIconAt(questline, false, nowMs)) return false
    return presetId !== PRESET_IDS.figmaQuest || !hasExistingFigmaQuestline
  })
}

function getMissingRandomRewardPresetIds(
  registry: InitRegistrySnapshot<ActiveRandomReward>,
  nowMs: number,
): RandomRewardPresetId[] {
  if (registry.userClearedAll) return []

  return RANDOM_REWARD_PRESETS.filter((preset) => {
    const reward = registry.items.get(preset.id)
    return !reward || reward.status === 'claimed' || reward.status === 'expired' || isExpired(reward.expiresAt, nowMs)
  }).map((preset) => preset.id)
}

/**
 * Builds a full preset initialization plan for manual reset flows.
 *
 * @param shouldResetRegistries - Whether applying the plan should clear registry state before creating presets.
 * @returns A plan that creates every preset and marks all registries initialized.
 */
export function createFullPresetInitPlan(shouldResetRegistries: boolean): InitPlan {
  return createFullPlan(shouldResetRegistries)
}

/**
 * Computes the offer auto-initialization plan from a registry snapshot.
 *
 * @param snapshot - Current registry flags, registry items, visible icon count, and timestamp.
 * @returns The registry reset, preset creation, and initialized-flag operations to apply.
 */
export function computeInitPlan(snapshot: InitSnapshot): InitPlan {
  if (snapshot.visibleIconCount === 0) {
    return createFullPlan(true)
  }

  const chainPresetIdsToCreate = getMissingChainOfferPresetIds(snapshot.chain, snapshot.nowMs)
  const questlinePresetIdsToCreate = getMissingQuestlinePresetIds(snapshot.questline, snapshot.nowMs)
  const randomRewardPresetIdsToCreate = getMissingRandomRewardPresetIds(snapshot.randomReward, snapshot.nowMs)

  return {
    shouldResetRegistries: false,
    chainPresetIdsToCreate,
    chainShouldMarkInitialized: shouldMarkInitialized(snapshot.chain, chainPresetIdsToCreate.length),
    questlinePresetIdsToCreate,
    questlineShouldMarkInitialized: shouldMarkInitialized(snapshot.questline, questlinePresetIdsToCreate.length),
    randomRewardPresetIdsToCreate,
    randomRewardShouldMarkInitialized: shouldMarkInitialized(
      snapshot.randomReward,
      randomRewardPresetIdsToCreate.length,
    ),
  }
}

/**
 * Checks whether an initialization plan contains any registry work.
 *
 * @param plan - Planned reset, creation, and initialized-flag operations.
 * @returns True when applying the plan would mutate at least one registry.
 */
export function planHasWork(plan: InitPlan): boolean {
  return (
    plan.shouldResetRegistries ||
    plan.chainPresetIdsToCreate.length > 0 ||
    plan.chainShouldMarkInitialized ||
    plan.questlinePresetIdsToCreate.length > 0 ||
    plan.questlineShouldMarkInitialized ||
    plan.randomRewardPresetIdsToCreate.length > 0 ||
    plan.randomRewardShouldMarkInitialized
  )
}
