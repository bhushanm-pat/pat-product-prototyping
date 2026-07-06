import { describe, expect, it } from 'vitest'
import {
  getQuestlineConfigDialogType,
  getQuestlineDialogType,
} from '@/app/questline-simulator/utils/getQuestlineDialogType'

describe('getQuestlineDialogType', () => {
  it('routes figma questlines to the figma dialog', () => {
    expect(getQuestlineDialogType('figma', 3)).toBe('figmaQuest')
  })

  it('routes sequential slim questlines to the sequential slim dialog', () => {
    expect(getQuestlineDialogType('sequential_slim', 1)).toBe('sequentialSlimQuest')
  })

  it('routes single normal questlines to the simple quest dialog', () => {
    expect(getQuestlineDialogType('normal', 1)).toBe('simpleQuest')
  })

  it('routes multi-quest normal questlines to the full questline dialog', () => {
    expect(getQuestlineDialogType('normal', 2)).toBe('questline')
  })

  it('maps config objects by quest count and visual style', () => {
    expect(
      getQuestlineConfigDialogType({
        visualStyle: 'sequential_slim',
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      }),
    ).toBe('sequentialSlimQuest')
  })
})
