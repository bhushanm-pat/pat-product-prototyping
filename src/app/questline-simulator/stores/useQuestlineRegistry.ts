/**
 * Questline Registry Store
 *
 * Multi-questline registry that manages multiple questlines simultaneously.
 * Built using the shared createRegistryStore factory.
 */

import { createRegistryStore } from '@/app/simulator-shared'
import type { ActiveQuest, ActiveQuestline, QuestlineConfig, QuestStatus, RngFunction } from '../types'
import { DEFAULT_CLAIM_WINDOW_MINUTES, DEFAULT_INITIAL_UNLOCKED_COUNT } from '../constants'
import { generateRewards } from '../utils/generators/generateRewards'
import { generateQuestTitle, generateQuestDescription } from '../utils/generators/generateText'
import { initializeQuestStatuses } from '../utils/stateTransitions'
import { validateConfig, isSimpleQuest } from '../utils/validateConfig'
import { coalesce } from '@/shared/utils/guards'
import { createQuestlineExtendedActions, type QuestlineExtendedActions } from './questlineRegistryActions'

const VALID_QUEST_STATUSES = new Set(['locked', 'in_progress', 'unclaimed', 'completed'])

function migrateQuestStatus(status: string): QuestStatus {
  if (VALID_QUEST_STATUSES.has(status)) {
    return status as QuestStatus
  }
  if (status === 'claimable') {
    return 'unclaimed'
  }
  return 'in_progress'
}

function migrateQuestline(questline: ActiveQuestline): ActiveQuestline {
  return {
    ...questline,
    quests: questline.quests.map((quest) => ({
      ...quest,
      status: migrateQuestStatus(quest.status),
    })),
  }
}

function createActiveQuest(
  config: QuestlineConfig['quests'][number],
  index: number,
  status: QuestStatus,
  isSimple: boolean,
  rng: RngFunction,
): ActiveQuest {
  const target = coalesce(config.target, 5)

  return {
    progressCurrent: 0,
    progressTarget: target,
    progressEvent: config.progressEvent,
    status,
    title: config.title ?? generateQuestTitle(config.progressEvent, index),
    description: generateQuestDescription(config.progressEvent, target),
    rewards: isSimple ? [] : generateRewards(config.rewards, rng),
  }
}

function buildActiveQuestline(_id: string, config: QuestlineConfig, rng: RngFunction = Math.random): ActiveQuestline {
  const isSimple = isSimpleQuest(config)
  const initialUnlockedCount = coalesce(config.initialUnlockedCount, DEFAULT_INITIAL_UNLOCKED_COUNT)
  const statuses = initializeQuestStatuses(config.quests.length, initialUnlockedCount)
  const quests = config.quests.map((questConfig, index) =>
    createActiveQuest(questConfig, index, statuses[index] ?? 'locked', isSimple, rng),
  )
  const now = Date.now()
  const configWithDefaults: QuestlineConfig = {
    ...config,
    claimWindowMinutes: coalesce(config.claimWindowMinutes, DEFAULT_CLAIM_WINDOW_MINUTES),
    initialUnlockedCount,
  }

  return {
    config: configWithDefaults,
    startedAt: now,
    expiresAt: now + config.durationMinutes * 60 * 1000,
    allQuestsCompletedAt: 0,
    quests,
    bonusReward: { claimed: false, rewards: generateRewards(config.bonusReward, rng) },
  }
}

function getResetFields(questline: ActiveQuestline): Partial<ActiveQuestline> {
  const initialStatuses = initializeQuestStatuses(
    questline.quests.length,
    questline.config.initialUnlockedCount ?? DEFAULT_INITIAL_UNLOCKED_COUNT,
  )

  return {
    quests: questline.quests.map((q, i) => ({
      ...q,
      progressCurrent: 0,
      status: initialStatuses[i] ?? 'locked',
    })),
    allQuestsCompletedAt: 0,
    bonusReward: { ...questline.bonusReward, claimed: false },
  }
}

/**
 * Provides the use Questline Registry store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useQuestlineRegistry = createRegistryStore<
  QuestlineConfig,
  ActiveQuestline,
  object,
  QuestlineExtendedActions
>({
  storeName: 'questline-registry',
  entityName: 'Questline',
  itemsKey: 'questlines',
  validateConfig,
  buildActive: buildActiveQuestline,
  getResetFields,
  migrateItem: migrateQuestline,
  createExtendedActions: createQuestlineExtendedActions,
})

export type { QuestlineExtendedActions }
