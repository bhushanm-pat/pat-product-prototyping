import { describe, expect, it } from 'vitest'

import {
  categoryCountLabel,
  categoryOptionExists,
  getFilteredIssues,
  getHiddenIssues,
  getVisibleIssues,
  hiddenIssueSummary,
  issueCountLabel,
  issueMatchesCategoryFilter,
  issueMatchesSeverityFilter,
  panelVariant,
  validationCategoryCount,
  validationCategoryGroups,
  validationCategoryOptions,
  validationCategorySummary,
  validationCategoryTestId,
  validationMessageId,
  validationSeveritySummary,
  type ValidationIssue,
} from './ValidationPanel.model'

const rewardErrorIssue: ValidationIssue = {
  category: 'Rewards',
  id: 'reward-error',
  message: 'Add at least one reward.',
  severity: 'error',
}

const timingWarningIssue: ValidationIssue = {
  category: 'Timing',
  id: 'timing-warning',
  message: 'Duration is short for a presentation demo.',
  severity: 'warning',
}

const timingInfoIssue: ValidationIssue = {
  category: 'Timing',
  id: 'timing-info',
  message: 'Duration helper copy is available.',
  severity: 'info',
}

describe('ValidationPanel model', () => {
  it('trims empty messages out of visible issues', () => {
    const visibleIssues = getVisibleIssues([
      rewardErrorIssue,
      { ...timingWarningIssue, id: 'blank', message: '   ' },
      { ...timingInfoIssue, id: 'empty', message: '' },
    ])

    expect(visibleIssues.map((issue) => issue.id)).toEqual(['reward-error'])
  })

  it('filters by severity and category, then reports hidden issues by object identity', () => {
    const issues = [rewardErrorIssue, timingWarningIssue, timingInfoIssue]
    const filteredIssues = getFilteredIssues(issues, 'warning', 'Timing')

    expect(filteredIssues.map((issue) => issue.id)).toEqual(['timing-warning'])
    expect(getHiddenIssues(issues, filteredIssues).map((issue) => issue.id)).toEqual(['reward-error', 'timing-info'])
    expect(issueMatchesSeverityFilter(timingWarningIssue, 'warning')).toBe(true)
    expect(issueMatchesSeverityFilter(timingWarningIssue, 'error')).toBe(false)
    expect(issueMatchesCategoryFilter(timingWarningIssue, 'Timing')).toBe(true)
    expect(issueMatchesCategoryFilter(timingWarningIssue, 'Rewards')).toBe(false)
  })

  it('lets callers detect stale category filters and fall back to all', () => {
    const options = validationCategoryOptions([rewardErrorIssue])

    expect(categoryOptionExists(options, 'Rewards')).toBe(true)
    expect(categoryOptionExists(options, 'Timing')).toBe(false)
    expect(categoryOptionExists(options, 'all')).toBe(true)
  })

  it('summarizes hidden issue counts with singular and plural labels', () => {
    expect(validationSeveritySummary([rewardErrorIssue, timingWarningIssue, timingInfoIssue])).toEqual([
      { id: 'error', label: '1 error', tone: 'error' },
      { id: 'warning', label: '1 warning', tone: 'warning' },
      { id: 'info', label: '1 info', tone: 'info' },
    ])
    expect(hiddenIssueSummary([rewardErrorIssue, timingWarningIssue, timingInfoIssue])).toBe(
      '1 error, 1 warning, 1 info',
    )
    expect(hiddenIssueSummary([rewardErrorIssue, { ...rewardErrorIssue, id: 'reward-error-2' }])).toBe('2 errors')
    expect(issueCountLabel(0, 'warning')).toBeNull()
    expect(issueCountLabel(2, 'warning')).toBe('2 warnings')
    expect(categoryCountLabel(1)).toBe('1 category')
    expect(categoryCountLabel(2)).toBe('2 categories')
  })

  it('sorts category summaries and uses error-over-warning-over-info tone precedence', () => {
    const issues: ValidationIssue[] = [
      { ...timingInfoIssue, category: 'Beta' },
      { ...timingWarningIssue, category: 'Beta' },
      { ...rewardErrorIssue, category: 'Alpha' },
      { ...timingInfoIssue, category: 'Gamma', id: 'gamma-info' },
      { ...timingWarningIssue, category: '   ', id: 'blank-category' },
    ]

    expect(validationCategoryCount(issues)).toBe(3)
    expect(validationCategoryGroups(issues).map((group) => group.category)).toEqual(['Alpha', 'Beta', 'Gamma'])
    expect(validationCategorySummary(issues)).toEqual([
      { id: 'alpha', label: 'Alpha: 1', tone: 'error' },
      { id: 'beta', label: 'Beta: 2', tone: 'warning' },
      { id: 'gamma', label: 'Gamma: 1', tone: 'info' },
    ])
    expect(validationCategoryTestId('Game Timing')).toBe('game-timing')
  })

  it('chooses panel variants with error-over-warning-over-info precedence', () => {
    expect(panelVariant([timingInfoIssue])).toBe('info')
    expect(panelVariant([timingInfoIssue, timingWarningIssue])).toBe('warning')
    expect(panelVariant([timingInfoIssue, timingWarningIssue, rewardErrorIssue])).toBe('danger')
  })

  it('creates message ids from slugged copy with an issue fallback', () => {
    expect(validationMessageId('Select at least one reward.', 0)).toBe('select-at-least-one-reward-0')
    expect(validationMessageId('!!!', 3)).toBe('issue-3')
  })

  it('builds sorted category options with counts', () => {
    expect(validationCategoryOptions([timingWarningIssue, rewardErrorIssue, timingInfoIssue])).toEqual([
      { value: 'all', label: 'All categories' },
      { value: 'Rewards', label: 'Rewards (1)' },
      { value: 'Timing', label: 'Timing (2)' },
    ])
  })
})
