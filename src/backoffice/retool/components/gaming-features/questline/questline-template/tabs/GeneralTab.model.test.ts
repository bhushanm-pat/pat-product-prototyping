import { describe, expect, it } from 'vitest'

import {
  PROGRESS_DISPLAY_OPTIONS,
  PROD_QUESTLINE_TYPES,
  QUESTLINE_TYPE_OPTIONS,
  START_TRIGGER_OPTIONS,
  dedupeQuestlineTags,
  emptyToNull,
  normalizeQuestlineTag,
} from './GeneralTab.model'

describe('Questline GeneralTab model', () => {
  it('surfaces the prod questline type subset in display order', () => {
    expect(PROD_QUESTLINE_TYPES).toEqual([
      'SIMPLE_QUEST',
      'SIMPLE_LIST_WITH_BONUS',
      'SEQUENTIAL_QUEST',
      'SEQUENTIAL_SLIM_QUEST',
    ])
    expect(QUESTLINE_TYPE_OPTIONS.map((option) => option.label)).toEqual([
      'Simple Quest (1 quest, 1 milestone)',
      'Simple List with Bonus',
      'Sequential Quest',
      'Sequential (Slim — max 3 rewards/quest)',
    ])
  })

  it('projects start trigger and progress display options from enum values', () => {
    expect(START_TRIGGER_OPTIONS).toEqual([
      { value: 'ASSIGNED', label: 'Assigned by admin' },
      { value: 'USER_MAKES_ANY_PROGRESS', label: 'Starts on any user progress' },
    ])
    expect(PROGRESS_DISPLAY_OPTIONS).toEqual([
      { value: 'PERCENTAGE', label: 'Percentage' },
      { value: 'ABSOLUTE', label: 'Absolute' },
    ])
  })

  it('normalizes and deduplicates questline tags', () => {
    const tags = [' VIP Launch! ', 'vip-launch', 'Stage 1', 'quest+bonus']

    expect(tags.map(normalizeQuestlineTag)).toEqual(['vip-launch', 'vip-launch', 'stage-1', 'questbonus'])
    expect(dedupeQuestlineTags(tags.map(normalizeQuestlineTag))).toEqual(['vip-launch', 'stage-1', 'questbonus'])
  })

  it('turns only empty strings into null', () => {
    expect(emptyToNull('')).toBeNull()
    expect(emptyToNull(' ')).toBe(' ')
    expect(emptyToNull('Terms')).toBe('Terms')
  })
})
