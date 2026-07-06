import { describe, expect, it } from 'vitest'

import {
  addMountedTab,
  getActiveTabValue,
  getTabKeyboardTargetIndex,
  tabsPanelId,
  tabsTabId,
} from '@/demo-ui/components/ui/feedback/Tabs.model'

const tabs = [{ id: 'first' }, { id: 'second' }, { id: 'third' }]

describe('Tabs model', () => {
  it('uses the controlled value when present and falls back to the first tab otherwise', () => {
    expect({
      emptyTabs: getActiveTabValue([], 'missing'),
      missingValue: getActiveTabValue(tabs, 'missing'),
      presentValue: getActiveTabValue(tabs, 'second'),
    }).toEqual({
      emptyTabs: undefined,
      missingValue: 'first',
      presentValue: 'second',
    })
  })

  it('wraps arrow key navigation across the tab list', () => {
    expect(getTabKeyboardTargetIndex(0, 'ArrowLeft', 3)).toBe(2)
    expect(getTabKeyboardTargetIndex(2, 'ArrowRight', 3)).toBe(0)
    expect(getTabKeyboardTargetIndex(1, 'ArrowLeft', 3)).toBe(0)
    expect(getTabKeyboardTargetIndex(1, 'ArrowRight', 3)).toBe(2)
  })

  it('uses Home and End for first and last tabs', () => {
    expect(getTabKeyboardTargetIndex(1, 'Home', 3)).toBe(0)
    expect(getTabKeyboardTargetIndex(1, 'End', 3)).toBe(2)
  })

  it('ignores invalid keys and empty tab lists', () => {
    expect({
      emptyEnd: getTabKeyboardTargetIndex(0, 'End', 0),
      emptyHome: getTabKeyboardTargetIndex(0, 'Home', 0),
      emptyLeft: getTabKeyboardTargetIndex(0, 'ArrowLeft', 0),
      invalidKey: getTabKeyboardTargetIndex(1, 'PageDown', 3),
      outOfRangeIndex: getTabKeyboardTargetIndex(-1, 'ArrowLeft', 3),
    }).toEqual({
      emptyEnd: undefined,
      emptyHome: undefined,
      emptyLeft: undefined,
      invalidKey: undefined,
      outOfRangeIndex: undefined,
    })
  })

  it('generates slugged tab and panel ids with tabs fallbacks', () => {
    expect(tabsTabId(':R1:', 'Bonus Offers!')).toBe('tabs-r1-bonus-offers-tab')
    expect(tabsPanelId(':R1:', 'Bonus Offers!')).toBe('tabs-r1-bonus-offers-panel')
    expect(tabsTabId('!!!', '   ')).toBe('tabs-tabs-tabs-tab')
    expect(tabsPanelId('!!!', '   ')).toBe('tabs-tabs-tabs-panel')
  })

  it('returns the previous mounted set when active tab is already mounted or missing', () => {
    const previous = new Set(['first'])

    expect(addMountedTab(previous, 'first')).toBe(previous)
    expect(addMountedTab(previous, undefined)).toBe(previous)
  })

  it('copies the mounted set when adding a newly active tab', () => {
    const previous = new Set(['first'])
    const next = addMountedTab(previous, 'second')

    expect(next).not.toBe(previous)
    expect(Array.from(previous)).toEqual(['first'])
    expect(Array.from(next)).toEqual(['first', 'second'])
  })
})
