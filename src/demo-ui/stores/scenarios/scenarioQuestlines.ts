import { useQuestlineRegistry, validateConfig } from '@/app/questline-simulator'
import type {
  ActiveQuest,
  ActiveQuestline,
  ProgressEvent,
  QuestConfig,
  QuestlineConfig,
  QuestStatus,
  VisualStyle,
} from '@/app/questline-simulator'
import type { GeneratedReward, RewardConfig } from '@/app/simulator-shared'
import type { QuestlinesSnapshot } from '@/demo-ui/types/scenario'

import { parseGeneratedReward } from './scenarioGeneratedRewards'
import {
  cloneRegistryEntries,
  hasOnlyValidRegistryEntries,
  normalizeRegistryEntries,
  registryEntriesToMap,
} from './scenarioRegistrySnapshot'
import {
  isNonBlankString,
  isNonNegativeFiniteNumber,
  isPositiveFiniteNumber,
  isPositiveSafeInteger,
  isRecord,
  oneOfString,
  optionalNonBlankString,
} from './scenarioSnapshotGuards'

const VISUAL_STYLE_VALUES = new Set<VisualStyle>(['normal', 'figma', 'sequential_slim'])
const PROGRESS_EVENT_VALUES = new Set<ProgressEvent>(['PLAY', 'WAGER', 'WIN'])
const QUEST_STATUS_VALUES = new Set<QuestStatus>(['locked', 'in_progress', 'unclaimed', 'completed'])

function parseVisualStyle(value: unknown): VisualStyle | null {
  return oneOfString(value, VISUAL_STYLE_VALUES)
}

function parseProgressEvent(value: unknown): ProgressEvent | null {
  return oneOfString(value, PROGRESS_EVENT_VALUES)
}

function parseQuestStatus(value: unknown): QuestStatus | null {
  return oneOfString(value, QUEST_STATUS_VALUES)
}

function parseRewardConfig(value: unknown): RewardConfig | null {
  if (!isRecord(value)) return null
  if (typeof value.gc !== 'boolean') return null
  if (typeof value.sc !== 'boolean') return null
  if (typeof value.freeSpins !== 'boolean') return null
  if (typeof value.collectiblePack !== 'boolean') return null

  return {
    avatar: value.avatar === true,
    avatarFrame: value.avatarFrame === true,
    collectiblePack: value.collectiblePack,
    freeSpins: value.freeSpins,
    gc: value.gc,
    sc: value.sc,
  }
}

function parseQuestConfig(value: unknown): QuestConfig | null {
  if (!isRecord(value)) return null
  const progressEvent = parseProgressEvent(value.progressEvent)
  const rewards = parseRewardConfig(value.rewards)
  if (progressEvent === null || rewards === null || !isPositiveFiniteNumber(value.target)) return null

  return {
    progressEvent,
    rewards,
    target: value.target,
  }
}

function parseQuestlineConfig(value: unknown): QuestlineConfig | null {
  if (!isRecord(value)) return null
  const visualStyle = parseVisualStyle(value.visualStyle)
  const bonusReward = parseRewardConfig(value.bonusReward)
  if (visualStyle === null || bonusReward === null) return null
  if (!Array.isArray(value.quests) || !isPositiveFiniteNumber(value.durationMinutes)) return null
  if (!isNonNegativeFiniteNumber(value.claimWindowMinutes)) return null

  const quests = value.quests.map(parseQuestConfig)
  if (quests.some((quest) => quest === null)) return null
  const config: QuestlineConfig = {
    bonusReward,
    claimWindowMinutes: value.claimWindowMinutes,
    durationMinutes: value.durationMinutes,
    quests: quests.filter((quest): quest is QuestConfig => quest !== null),
    visualStyle,
  }
  applyQuestlineConfigOptionals(config, value)

  return validateConfig(config).success ? config : null
}

function applyQuestlineConfigOptionals(config: QuestlineConfig, value: Record<string, unknown>): void {
  const displayDescription = optionalNonBlankString(value.displayDescription)
  const displayName = optionalNonBlankString(value.displayName)
  const displayTagline = optionalNonBlankString(value.displayTagline)
  const headerImageUrl = optionalNonBlankString(value.headerImageUrl)
  const completedHeaderUrl = optionalNonBlankString(value.completedHeaderUrl)
  const listHeaderImageUrlUserLost = optionalNonBlankString(value.listHeaderImageUrlUserLost)
  const linkBackToSelectedQuestlineTemplateCode = optionalNonBlankString(value.linkBackToSelectedQuestlineTemplateCode)
  const termsUrl = optionalNonBlankString(value.termsUrl)

  if (displayDescription !== undefined) config.displayDescription = displayDescription
  if (displayName !== undefined) config.displayName = displayName
  if (displayTagline !== undefined) config.displayTagline = displayTagline
  if (headerImageUrl !== undefined) config.headerImageUrl = headerImageUrl
  if (completedHeaderUrl !== undefined) config.completedHeaderUrl = completedHeaderUrl
  if (listHeaderImageUrlUserLost !== undefined) config.listHeaderImageUrlUserLost = listHeaderImageUrlUserLost
  if (linkBackToSelectedQuestlineTemplateCode !== undefined) {
    config.linkBackToSelectedQuestlineTemplateCode = linkBackToSelectedQuestlineTemplateCode
  }
  if (termsUrl !== undefined) config.termsUrl = termsUrl
  if (isPositiveSafeInteger(value.initialUnlockedCount)) config.initialUnlockedCount = value.initialUnlockedCount
}

function parseGeneratedRewards(value: unknown): GeneratedReward[] | null {
  if (!Array.isArray(value)) return null
  const rewards = value.map(parseGeneratedReward)
  return rewards.some((reward) => reward === null)
    ? null
    : rewards.filter((reward): reward is GeneratedReward => reward !== null)
}

function parseActiveQuest(value: unknown): ActiveQuest | null {
  if (!isRecord(value)) return null
  const progressEvent = parseProgressEvent(value.progressEvent)
  const status = parseQuestStatus(value.status)
  const rewards = parseGeneratedRewards(value.rewards)
  if (progressEvent === null || status === null || rewards === null) return null
  if (!isNonNegativeFiniteNumber(value.progressCurrent) || !isPositiveFiniteNumber(value.progressTarget)) return null
  if (!isNonBlankString(value.title) || !isNonBlankString(value.description)) return null

  return {
    description: value.description,
    progressCurrent: value.progressCurrent,
    progressEvent,
    progressTarget: value.progressTarget,
    rewards,
    status,
    title: value.title,
  }
}

function parseBonusReward(value: unknown): ActiveQuestline['bonusReward'] | null {
  if (!isRecord(value)) return null
  if (typeof value.claimed !== 'boolean') return null
  const rewards = parseGeneratedRewards(value.rewards)
  return rewards === null ? null : { claimed: value.claimed, rewards }
}

function parseActiveQuestline(value: unknown): ActiveQuestline | null {
  if (!isRecord(value)) return null
  const config = parseQuestlineConfig(value.config)
  if (config === null) return null
  if (!isNonNegativeFiniteNumber(value.startedAt) || !isNonNegativeFiniteNumber(value.expiresAt)) return null
  if (!isNonNegativeFiniteNumber(value.allQuestsCompletedAt) || !Array.isArray(value.quests)) return null

  const quests = value.quests.map(parseActiveQuest)
  const bonusReward = parseBonusReward(value.bonusReward)
  if (quests.some((quest) => quest === null) || bonusReward === null || quests.length !== config.quests.length) {
    return null
  }

  return {
    allQuestsCompletedAt: value.allQuestsCompletedAt,
    bonusReward,
    config,
    expiresAt: value.expiresAt,
    quests: quests.filter((quest): quest is ActiveQuest => quest !== null),
    startedAt: value.startedAt,
  }
}

function parseQuestlineEntry(entry: unknown): [string, ActiveQuestline] | null {
  if (!Array.isArray(entry) || entry.length !== 2 || !isNonBlankString(entry[0])) return null
  const questline = parseActiveQuestline(entry[1])
  return questline === null ? null : [entry[0], questline]
}

function normalizeQuestlineEntries(value: unknown): Array<[string, ActiveQuestline]> {
  return normalizeRegistryEntries(value, parseQuestlineEntry)
}

/** Extracts current Questline simulator registry state for reusable scenario setups. */
export function extractQuestlinesSnapshot(): QuestlinesSnapshot {
  const state = useQuestlineRegistry.getState()

  return {
    hasInitialized: state.hasInitialized,
    questlines: cloneRegistryEntries(state.items),
    userClearedAll: state.userClearedAll,
  }
}

/** Normalizes imported or legacy Questline simulator registry state. */
export function normalizeQuestlinesSnapshot(snapshot: unknown): QuestlinesSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) {
    return {
      hasInitialized: false,
      questlines: [],
      userClearedAll: false,
    }
  }

  return {
    hasInitialized: snapshot.hasInitialized === true,
    questlines: normalizeQuestlineEntries(snapshot.questlines),
    userClearedAll: snapshot.userClearedAll === true,
  }
}

/** Restores Questline simulator registry state into the app store. */
export function restoreQuestlinesSnapshot(snapshot: QuestlinesSnapshot): void {
  ;(
    useQuestlineRegistry.setState as (partial: {
      hasInitialized: boolean
      items: Map<string, ActiveQuestline>
      userClearedAll: boolean
    }) => void
  )({
    hasInitialized: snapshot.hasInitialized,
    items: registryEntriesToMap(snapshot.questlines),
    userClearedAll: snapshot.userClearedAll,
  })
}

/** Returns true when an imported Questline simulator snapshot is well-formed. */
export function isValidQuestlinesSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (typeof snapshot.hasInitialized !== 'boolean' || typeof snapshot.userClearedAll !== 'boolean') return false
  return hasOnlyValidRegistryEntries(snapshot.questlines, parseQuestlineEntry)
}
