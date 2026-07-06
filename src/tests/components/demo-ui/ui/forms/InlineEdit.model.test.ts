import { describe, expect, it, vi } from 'vitest'

import { resolveInlineEditSave } from '@/demo-ui/components/ui/forms/InlineEdit.model'

describe('resolveInlineEditSave', () => {
  it('returns disabled before trimming or validation', () => {
    const validate = vi.fn(() => 'Cannot save')

    const result = resolveInlineEditSave({
      disabled: true,
      editValue: 'Draft',
      currentValue: 'Current',
      validate,
    })

    expect(result).toEqual({ kind: 'disabled' })
    expect(validate).not.toHaveBeenCalled()
  })

  it('runs validation before the empty check', () => {
    const validate = vi.fn(() => 'Validator wins')

    const result = resolveInlineEditSave({
      disabled: false,
      editValue: '   ',
      currentValue: 'Current',
      validate,
    })

    expect(validate).toHaveBeenCalledWith('')
    expect(result).toEqual({ kind: 'invalid', error: 'Validator wins' })
  })

  it('returns validator errors', () => {
    const result = resolveInlineEditSave({
      disabled: false,
      editValue: 'AB',
      currentValue: 'Current',
      validate: (value) => (value.length < 3 ? 'Use at least 3 characters' : undefined),
    })

    expect(result).toEqual({ kind: 'invalid', error: 'Use at least 3 characters' })
  })

  it('returns an empty error for blank values', () => {
    const result = resolveInlineEditSave({
      disabled: false,
      editValue: '   ',
      currentValue: 'Current',
    })

    expect(result).toEqual({ kind: 'empty', error: 'Value cannot be empty' })
  })

  it('returns unchanged for a valid value matching the current value', () => {
    const result = resolveInlineEditSave({
      disabled: false,
      editValue: 'Current',
      currentValue: 'Current',
    })

    expect(result).toEqual({ kind: 'unchanged', value: 'Current' })
  })

  it('returns changed for a valid value different from the current value', () => {
    const result = resolveInlineEditSave({
      disabled: false,
      editValue: 'Renamed',
      currentValue: 'Current',
    })

    expect(result).toEqual({ kind: 'changed', value: 'Renamed' })
  })

  it('trims before validation and comparison', () => {
    const validate = vi.fn(() => undefined)

    const result = resolveInlineEditSave({
      disabled: false,
      editValue: '  Current  ',
      currentValue: 'Current',
      validate,
    })

    expect(validate).toHaveBeenCalledWith('Current')
    expect(result).toEqual({ kind: 'unchanged', value: 'Current' })
  })
})
