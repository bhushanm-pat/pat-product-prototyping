import { describe, expect, it } from 'vitest'

import {
  EMPTY_MILESTONE,
  EMPTY_PLACEMENT,
  EMPTY_QUEST,
  EMPTY_TEMPLATE,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type {
  Quest,
  QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import {
  hasTemplateErrors,
  validateTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

function cloneTemplate(template: QuestlineTemplate): QuestlineTemplate {
  return JSON.parse(JSON.stringify(template)) as QuestlineTemplate
}

function buildQuest(index: number, rewardCodes: string[] = []): Quest {
  return {
    ...EMPTY_QUEST,
    name: `quest_${String(index + 1)}`,
    displayName: `Quest ${String(index + 1)}`,
    ranking: index,
    rewardCodes,
  }
}

function getSlimTemplate(): QuestlineTemplate {
  return cloneTemplate({
    ...EMPTY_TEMPLATE,
    templateCode: 'sequential-slim-test',
    name: 'sequential_slim_test',
    displayName: 'Sequential Slim Test',
    displayNameShort: 'Slim Test',
    questlineType: 'SEQUENTIAL_SLIM_QUEST',
    initialUnlockedCount: 1,
    detailView: {
      ...EMPTY_TEMPLATE.detailView,
      type: 'SIMPLE_LIST_WITH_BONUS',
      listHeaderImageUrl: 'https://example.com/header.webp',
    },
    placements: [
      {
        ...EMPTY_PLACEMENT,
        placementTemplateId: 1,
        url1: 'https://example.com/questline',
      },
    ],
    quests: [buildQuest(0, ['reward-1']), buildQuest(1)],
    milestones: [],
  })
}

describe('Retool questline template validation', () => {
  it('accepts the Sequential Slim fixture', () => {
    expect(hasTemplateErrors(validateTemplate(getSlimTemplate()))).toBe(false)
  })

  it('requires at least 2 quests for Sequential Slim', () => {
    const template = getSlimTemplate()
    const firstQuest = template.quests[0]
    if (!firstQuest) throw new Error('Expected first quest fixture')

    template.quests = [firstQuest]

    expect(validateTemplate(template).quests).toBe('SEQUENTIAL_SLIM_QUEST requires at least 2 quests.')
  })

  it('requires initial unlocked count to be inside quest count', () => {
    const template = getSlimTemplate()
    template.initialUnlockedCount = template.quests.length + 1

    expect(validateTemplate(template).initialUnlockedCount).toBe(
      `Count of initially unlocked quests (${String(template.initialUnlockedCount)}) cannot exceed total quests (${String(
        template.quests.length,
      )}).`,
    )
  })

  it('blocks opt-in for Sequential Slim', () => {
    const template = getSlimTemplate()
    template.optInRequired = true

    expect(validateTemplate(template).optInRequired).toBe('Sequential questlines cannot require opt-in.')
  })

  it('limits Sequential Slim quest rewards to 3 total fixed and random rewards', () => {
    const template = getSlimTemplate()
    const firstQuest = template.quests[0]
    if (!firstQuest) throw new Error('Expected first quest fixture')

    firstQuest.rewardCodes = ['reward-1', 'reward-2', 'reward-3', 'reward-4']
    firstQuest.randomRewardCodes = []
    firstQuest.draftRewards = []

    expect(validateTemplate(template).questsPerIndex.get(0)?.rewards).toBe(
      'Sequential Slim quests support up to 3 rewards.',
    )
  })

  it('requires at least one quest or milestone reward for Sequential Slim', () => {
    const template = getSlimTemplate()
    template.quests = template.quests.map((quest) => ({
      ...quest,
      rewardCodes: [],
      randomRewardCodes: [],
      draftRewards: [],
    }))
    template.milestones = template.milestones.map((milestone) => ({
      ...milestone,
      rewardCodes: [],
      randomRewardCodes: [],
      draftRewards: [],
    }))

    expect(validateTemplate(template).quests).toBe('At least one reward must exist on a quest or milestone.')
  })

  it('allows only one milestone for Sequential Slim', () => {
    const template = getSlimTemplate()

    template.milestones = [
      { ...EMPTY_MILESTONE, progressRequiredPercentage: 100 },
      { ...EMPTY_MILESTONE, progressRequiredPercentage: 80 },
    ]

    const errors = validateTemplate(template)
    expect(errors.milestones).toBe('SEQUENTIAL_SLIM_QUEST supports at most one milestone.')
  })

  it('requires a Sequential Slim bonus milestone to be full progress', () => {
    const template = getSlimTemplate()

    template.milestones = [{ ...EMPTY_MILESTONE, progressRequiredPercentage: 80 }]

    const errors = validateTemplate(template)
    expect(errors.milestonesPerIndex.get(0)?.progressRequiredPercentage).toBe('Progress must be exactly 100.')
  })
})
