import type { ActiveQuestline, ProgressEvent, QuestConfig, RewardConfig, VisualStyle } from '@/app/questline-simulator'

type RngFunction = () => number

const QUEST_EVENTS: readonly ProgressEvent[] = ['PLAY', 'WAGER', 'WIN']

/** Demo-friendly target ranges so generated quests stay quick to complete. */
const QUEST_TARGET_RANGES: Record<ProgressEvent, { min: number; max: number; step: number }> = {
  PLAY: { min: 3, max: 10, step: 1 },
  WAGER: { min: 50, max: 250, step: 25 },
  WIN: { min: 50, max: 150, step: 25 },
}

const QUEST_REWARD_KEYS = ['gc', 'sc', 'freeSpins', 'collectiblePack', 'avatar'] as const

function pickRandom<T>(items: readonly T[], rng: RngFunction): T {
  const item = items[Math.floor(rng() * items.length)]
  if (item === undefined) throw new Error('pickRandom called on empty array')
  return item
}

function randomTarget(event: ProgressEvent, rng: RngFunction): number {
  const range = QUEST_TARGET_RANGES[event]
  const steps = Math.floor((range.max - range.min) / range.step)
  return range.min + Math.floor(rng() * (steps + 1)) * range.step
}

function randomQuestRewards(rng: RngFunction): RewardConfig {
  const primary = pickRandom(['gc', 'sc', 'freeSpins'] as const, rng)
  const extra = rng() < 0.35 ? pickRandom(QUEST_REWARD_KEYS, rng) : null
  return {
    gc: primary === 'gc' || extra === 'gc',
    sc: primary === 'sc' || extra === 'sc',
    freeSpins: primary === 'freeSpins' || extra === 'freeSpins',
    collectiblePack: extra === 'collectiblePack',
    avatar: extra === 'avatar',
  }
}

/** Generates demo-friendly random quests for the requested quest count. */
export function generateRandomQuests(count: number, rng: RngFunction = Math.random): QuestConfig[] {
  return Array.from({ length: Math.max(1, count) }, () => {
    const progressEvent = pickRandom(QUEST_EVENTS, rng)
    return {
      progressEvent,
      target: randomTarget(progressEvent, rng),
      rewards: randomQuestRewards(rng),
    }
  })
}

/**
 * Adjusts a quest list to the requested count, keeping configured quests
 * and appending randomly generated ones when the list grows.
 */
export function resizeQuestList(quests: QuestConfig[], count: number, rng: RngFunction = Math.random): QuestConfig[] {
  const nextCount = Math.max(1, count)
  if (nextCount <= quests.length) return quests.slice(0, nextCount)
  return [...quests, ...generateRandomQuests(nextCount - quests.length, rng)]
}

/** Creates the default one-step PLAY quest used by the simulator. */
export function createDefaultQuest(): QuestConfig {
  return {
    progressEvent: 'PLAY',
    target: 5,
    rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
  }
}

/** Creates the default simple quest preset. */
export function createSimpleConfig(): QuestConfig[] {
  return [createDefaultQuest()]
}

/** Creates the default two-step questline preset. */
export function createQuestlineConfig(): QuestConfig[] {
  return [
    { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    { progressEvent: 'WAGER', target: 100, rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
  ]
}

/** Creates the four-step Figma questline preset for visual-theme review. */
export function createFigmaQuestlineConfig(): QuestConfig[] {
  return [
    { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    { progressEvent: 'WAGER', target: 100, rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
    { progressEvent: 'WIN', target: 75, rewards: { gc: false, sc: false, freeSpins: true, collectiblePack: false } },
    { progressEvent: 'PLAY', target: 10, rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: true } },
  ]
}

export interface QuestlineReviewPreset {
  id: string
  label: string
  visualStyle: VisualStyle
  quests: () => QuestConfig[]
}

export const QUESTLINE_REVIEW_PRESETS: QuestlineReviewPreset[] = [
  { id: 'simple', label: 'Simple quest', visualStyle: 'normal', quests: createSimpleConfig },
  { id: 'two-step', label: 'Two-step line', visualStyle: 'normal', quests: createQuestlineConfig },
  { id: 'figma-four-step', label: 'Figma 4-step', visualStyle: 'figma', quests: createFigmaQuestlineConfig },
  { id: 'sequential-slim', label: 'Sequential Slim', visualStyle: 'sequential_slim', quests: createQuestlineConfig },
]

const REWARD_KEYS: ReadonlyArray<keyof RewardConfig> = [
  'gc',
  'sc',
  'freeSpins',
  'collectiblePack',
  'avatarFrame',
  'avatar',
]

function areRewardsEqual(a: RewardConfig, b: RewardConfig): boolean {
  return REWARD_KEYS.every((key) => (a[key] === true) === (b[key] === true))
}

function areQuestConfigsEqual(a: QuestConfig, b: QuestConfig): boolean {
  return a.progressEvent === b.progressEvent && a.target === b.target && areRewardsEqual(a.rewards, b.rewards)
}

function areQuestListsEqual(a: QuestConfig[], b: QuestConfig[]): boolean {
  return (
    a.length === b.length &&
    a.every((quest, index) => {
      const other = b[index]
      return other !== undefined && areQuestConfigsEqual(quest, other)
    })
  )
}

function getQuestlineStyleLabel(style: VisualStyle): string {
  if (style === 'figma') return 'Figma'
  if (style === 'sequential_slim') return 'Slim'
  return ''
}

/** Gets the compact row label for an active questline. */
export function getQuestlineLabel(questline: ActiveQuestline): string {
  const style = getQuestlineStyleLabel(questline.config.visualStyle)
  const count = questline.config.quests.length
  if (count === 1) return style ? `${style} Simple` : 'Simple'
  return style ? `${style} ${String(count)}Q` : `${String(count)} Quests`
}

/** Returns whether the current editor state matches a review preset exactly. */
export function isQuestlinePresetActive(
  preset: QuestlineReviewPreset,
  visualStyle: VisualStyle,
  quests: QuestConfig[],
): boolean {
  return visualStyle === preset.visualStyle && areQuestListsEqual(quests, preset.quests())
}
