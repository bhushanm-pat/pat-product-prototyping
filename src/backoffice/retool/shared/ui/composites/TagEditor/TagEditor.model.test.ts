import { describe, expect, it } from 'vitest'
import { appendTags, selectTagSuggestions, shouldBatchPaste, statusMessage, visibleTags } from './TagEditor.model'

const normalize = (draft: string): string => draft.trim().toLowerCase()

describe('TagEditor model', () => {
  it('appends normalized batch tags while counting duplicates and rejects', () => {
    expect(appendTags(['vip'], 'vip, sc, ,GC\nsc', normalize, true)).toEqual({
      tags: ['vip', 'sc', 'gc'],
      added: 2,
      duplicates: 2,
      rejected: 1,
    })
  })

  it('preserves unsplit drafts when comma splitting is disabled', () => {
    expect(appendTags([], 'VIP,SC', normalize, false)).toEqual({
      tags: ['vip,sc'],
      added: 1,
      duplicates: 0,
      rejected: 0,
    })
  })

  it('selects visible tags and concise status messages', () => {
    expect(visibleTags(['a', 'b', 'c'], false, 2)).toEqual(['a', 'b'])
    expect(visibleTags(['a', 'b', 'c'], true, 2)).toEqual(['a', 'b', 'c'])
    expect(statusMessage({ added: 0, duplicates: 1, rejected: 0 })).toBe('Tag already exists.')
  })

  it('normalizes, dedupes, and limits suggestions against the active draft', () => {
    expect(
      selectTagSuggestions(['alpha'], [' Alpha ', 'alpine', 'alpine', 'beta', 'alert'], 'al', normalize, 2),
    ).toEqual(['alpine', 'alert'])
  })

  it('only batches paste text when separator splitting is enabled', () => {
    expect(shouldBatchPaste('a,b', true)).toBe(true)
    expect(shouldBatchPaste('a,b', false)).toBe(false)
    expect(shouldBatchPaste('abc', true)).toBe(false)
  })
})
