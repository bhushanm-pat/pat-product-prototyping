/**
 * State Transitions Tests
 *
 * Tests for quest status state machine transitions.
 */

import { describe, it, expect } from 'vitest'
import {
  initializeQuestStatuses,
  getNextQuestStatus,
  shouldUnlockNextQuest,
  areAllQuestsCompleted,
  findActiveQuestIndex,
} from '../utils/stateTransitions'
import type { ActiveQuest } from '../types'

// Helper to create a minimal ActiveQuest for testing
function createQuest(status: ActiveQuest['status']): ActiveQuest {
  return {
    progressCurrent: 0,
    progressTarget: 50,
    progressEvent: 'PLAY',
    status,
    title: 'Test Quest',
    description: 'Test description',
    rewards: [],
  }
}

describe('initializeQuestStatuses', () => {
  describe('simple quest (1 quest)', () => {
    it('starts first quest as in_progress', () => {
      const statuses = initializeQuestStatuses(1)
      expect(statuses).toEqual(['in_progress'])
    })
  })

  describe('multi-quest (2+ quests)', () => {
    it('starts first quest as in_progress, rest as locked', () => {
      const statuses = initializeQuestStatuses(3)
      expect(statuses).toEqual(['in_progress', 'locked', 'locked'])
    })

    it('handles 5 quests', () => {
      const statuses = initializeQuestStatuses(5)
      expect(statuses).toEqual(['in_progress', 'locked', 'locked', 'locked', 'locked'])
    })

    it('handles 2 quests', () => {
      const statuses = initializeQuestStatuses(2)
      expect(statuses).toEqual(['in_progress', 'locked'])
    })

    it('supports multiple initially unlocked sequential quests', () => {
      const statuses = initializeQuestStatuses(4, 2)
      expect(statuses).toEqual(['in_progress', 'in_progress', 'locked', 'locked'])
    })
  })

  describe('edge cases', () => {
    it('returns empty array for 0 quests', () => {
      const statuses = initializeQuestStatuses(0)
      expect(statuses).toEqual([])
    })

    it('returns empty array for negative count', () => {
      const statuses = initializeQuestStatuses(-1)
      expect(statuses).toEqual([])
    })
  })
})

describe('getNextQuestStatus', () => {
  describe('locked status', () => {
    it('stays locked regardless of completion', () => {
      expect(getNextQuestStatus('locked', false)).toBe('locked')
      expect(getNextQuestStatus('locked', true)).toBe('locked')
    })
  })

  describe('in_progress status', () => {
    it('stays in_progress when not complete', () => {
      expect(getNextQuestStatus('in_progress', false)).toBe('in_progress')
    })

    it('becomes unclaimed when complete', () => {
      expect(getNextQuestStatus('in_progress', true)).toBe('unclaimed')
    })
  })

  describe('unclaimed status', () => {
    it('stays unclaimed regardless of completion', () => {
      expect(getNextQuestStatus('unclaimed', false)).toBe('unclaimed')
      expect(getNextQuestStatus('unclaimed', true)).toBe('unclaimed')
    })
  })

  describe('completed status', () => {
    it('stays completed (terminal state)', () => {
      expect(getNextQuestStatus('completed', false)).toBe('completed')
      expect(getNextQuestStatus('completed', true)).toBe('completed')
    })
  })
})

describe('shouldUnlockNextQuest', () => {
  it('returns true when next quest exists and is locked', () => {
    const quests = [createQuest('completed'), createQuest('locked')]
    expect(shouldUnlockNextQuest(quests, 0)).toBe(true)
  })

  it('returns false when there is no next quest', () => {
    const quests = [createQuest('completed')]
    expect(shouldUnlockNextQuest(quests, 0)).toBe(false)
  })

  it('returns false when next quest is not locked', () => {
    const quests = [createQuest('completed'), createQuest('in_progress')]
    expect(shouldUnlockNextQuest(quests, 0)).toBe(false)
  })

  it('handles middle-of-list claims', () => {
    const quests = [createQuest('completed'), createQuest('completed'), createQuest('locked')]
    expect(shouldUnlockNextQuest(quests, 1)).toBe(true)
  })

  it('returns false for last quest', () => {
    const quests = [createQuest('completed'), createQuest('completed'), createQuest('completed')]
    expect(shouldUnlockNextQuest(quests, 2)).toBe(false)
  })
})

describe('areAllQuestsCompleted', () => {
  it('returns true when all quests are completed', () => {
    const quests = [createQuest('completed'), createQuest('completed'), createQuest('completed')]
    expect(areAllQuestsCompleted(quests)).toBe(true)
  })

  it('returns false when any quest is not completed', () => {
    expect(areAllQuestsCompleted([createQuest('completed'), createQuest('unclaimed')])).toBe(false)

    expect(areAllQuestsCompleted([createQuest('completed'), createQuest('in_progress')])).toBe(false)

    expect(areAllQuestsCompleted([createQuest('completed'), createQuest('locked')])).toBe(false)
  })

  it('returns true for single completed quest (simple quest)', () => {
    expect(areAllQuestsCompleted([createQuest('completed')])).toBe(true)
  })

  it('returns true for empty array', () => {
    expect(areAllQuestsCompleted([])).toBe(true)
  })
})

describe('findActiveQuestIndex', () => {
  it('returns index of first in_progress quest', () => {
    const quests = [createQuest('completed'), createQuest('in_progress'), createQuest('locked')]
    expect(findActiveQuestIndex(quests)).toBe(1)
  })

  it('returns null when no quest is in_progress', () => {
    const quests = [createQuest('completed'), createQuest('unclaimed'), createQuest('locked')]
    expect(findActiveQuestIndex(quests)).toBe(null)
  })

  it('returns 0 for simple quest in progress', () => {
    const quests = [createQuest('in_progress')]
    expect(findActiveQuestIndex(quests)).toBe(0)
  })

  it('returns null for all completed', () => {
    const quests = [createQuest('completed'), createQuest('completed')]
    expect(findActiveQuestIndex(quests)).toBe(null)
  })

  it('returns null for empty array', () => {
    expect(findActiveQuestIndex([])).toBe(null)
  })
})
