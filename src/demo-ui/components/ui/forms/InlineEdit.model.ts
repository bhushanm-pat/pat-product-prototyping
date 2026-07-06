export interface ResolveInlineEditSaveParams {
  disabled: boolean
  editValue: string
  currentValue: string
  validate?: (value: string) => string | undefined
}

export type InlineEditSaveResult =
  | { kind: 'disabled' }
  | { kind: 'invalid'; error: string }
  | { kind: 'empty'; error: 'Value cannot be empty' }
  | { kind: 'unchanged'; value: string }
  | { kind: 'changed'; value: string }

/**
 * Resolves the deterministic save outcome for an inline edit.
 *
 * @param params - Current edit state and optional validation callback.
 * @returns A discriminated save result for the caller to map to UI effects.
 */
export function resolveInlineEditSave({
  disabled,
  editValue,
  currentValue,
  validate,
}: ResolveInlineEditSaveParams): InlineEditSaveResult {
  if (disabled) {
    return { kind: 'disabled' }
  }

  const value = editValue.trim()
  const validationError = validate?.(value)

  if (validationError) {
    return { kind: 'invalid', error: validationError }
  }

  if (!value) {
    return { kind: 'empty', error: 'Value cannot be empty' }
  }

  if (value === currentValue) {
    return { kind: 'unchanged', value }
  }

  return { kind: 'changed', value }
}
