import { describe, expect, it } from 'vitest'

import {
  addListDetailClass,
  canMoveRowDown,
  canMoveRowUp,
  canSelectRow,
  hasRowActions,
  resolveListDetailState,
  resolveRowState,
} from './ListDetail.model'

describe('ListDetail model', () => {
  it('resolves add, remove, and selection guards', () => {
    expect(resolveListDetailState({ itemCount: 2, selectedIndex: 1, minItems: 1, maxItems: 3 })).toEqual({
      canAddMore: true,
      canRemove: true,
      hasSelection: true,
    })

    expect(resolveListDetailState({ itemCount: 2, selectedIndex: 0, minItems: 2, maxItems: 2 })).toEqual({
      canAddMore: false,
      canRemove: false,
      hasSelection: true,
    })

    expect(resolveListDetailState({ itemCount: 2, selectedIndex: -1 })).toMatchObject({ hasSelection: false })
    expect(resolveListDetailState({ itemCount: 2, selectedIndex: 2 })).toMatchObject({ hasSelection: false })
    expect(resolveListDetailState({ itemCount: 0, selectedIndex: 0 })).toMatchObject({ hasSelection: false })
  })

  it('joins enabled ListDetail CSS module classes in caller order', () => {
    expect(
      addListDetailClass('base', [
        { enabled: true, className: 'active' },
        { enabled: false, className: 'muted' },
        { enabled: true, className: 'error' },
      ]),
    ).toBe('base active error')

    expect(addListDetailClass('base', [], 'extra')).toBe('base extra')
  })

  it('resolves active, muted, error, side, and disabled row state flags', () => {
    expect(
      resolveRowState({
        isActive: true,
        hasError: true,
        muted: true,
        disabled: true,
        hasLeading: true,
        hasTrailing: false,
      }),
    ).toEqual({
      isActive: true,
      hasError: true,
      isMuted: true,
      isDisabled: true,
      hasSides: true,
      canSelect: false,
      mutedValue: 'true',
    })

    expect(
      resolveRowState({
        isActive: false,
        hasLeading: false,
        hasTrailing: true,
      }),
    ).toMatchObject({
      hasError: false,
      isMuted: false,
      isDisabled: false,
      hasSides: true,
      canSelect: true,
      mutedValue: 'false',
    })
  })

  it('blocks selection only for explicitly disabled rows', () => {
    expect(canSelectRow(true)).toBe(false)
    expect(canSelectRow(false)).toBe(true)
    expect(canSelectRow(undefined)).toBe(true)
  })

  it('shows row actions when any row action handler is present', () => {
    const handler = () => undefined

    expect(hasRowActions({})).toBe(false)
    expect(hasRowActions({ onRemove: handler })).toBe(true)
    expect(hasRowActions({ onDuplicate: handler })).toBe(true)
    expect(hasRowActions({ onMove: handler })).toBe(true)
  })

  it('resolves move up and down button boundaries', () => {
    expect(canMoveRowUp(0)).toBe(false)
    expect(canMoveRowUp(1)).toBe(true)

    expect(canMoveRowDown(0, 1)).toBe(false)
    expect(canMoveRowDown(0, 2)).toBe(true)
    expect(canMoveRowDown(1, 2)).toBe(false)
  })
})
