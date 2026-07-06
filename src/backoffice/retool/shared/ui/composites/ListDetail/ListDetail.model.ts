interface ListDetailStateInput {
  itemCount: number
  selectedIndex: number
  minItems?: number
  maxItems?: number
}

interface ListDetailState {
  canAddMore: boolean
  canRemove: boolean
  hasSelection: boolean
}

interface ListDetailClassToggle {
  enabled: boolean
  className: string
}

interface RowStateInput {
  isActive: boolean
  hasError?: boolean
  muted?: boolean
  disabled?: boolean
  hasLeading: boolean
  hasTrailing: boolean
}

interface RowState {
  isActive: boolean
  hasError: boolean
  isMuted: boolean
  isDisabled: boolean
  hasSides: boolean
  canSelect: boolean
  mutedValue: 'true' | 'false'
}

interface RowActionsInput {
  onRemove?: unknown
  onDuplicate?: unknown
  onMove?: unknown
}

/** Resolves list-level guards shared by add, remove, and detail selection rendering. */
export function resolveListDetailState({
  itemCount,
  selectedIndex,
  minItems,
  maxItems,
}: ListDetailStateInput): ListDetailState {
  return {
    canAddMore: maxItems === undefined || itemCount < maxItems,
    canRemove: minItems === undefined || itemCount > minItems,
    hasSelection: itemCount > 0 && selectedIndex >= 0 && selectedIndex < itemCount,
  }
}

/** Joins a base CSS module class with enabled optional CSS module classes. */
export function addListDetailClass(
  baseClassName: string,
  toggles: readonly ListDetailClassToggle[],
  extraClassName?: string,
): string {
  const classNames = [baseClassName]
  for (const toggle of toggles) {
    if (toggle.enabled) classNames.push(toggle.className)
  }
  if (extraClassName !== undefined) classNames.push(extraClassName)
  return classNames.join(' ')
}

/** Resolves row flags that drive selection, ARIA state, data attributes, and class toggles. */
export function resolveRowState({
  isActive,
  hasError,
  muted,
  disabled,
  hasLeading,
  hasTrailing,
}: RowStateInput): RowState {
  const isMuted = muted === true
  return {
    isActive,
    hasError: hasError === true,
    isMuted,
    isDisabled: disabled === true,
    hasSides: hasLeading || hasTrailing,
    canSelect: canSelectRow(disabled),
    mutedValue: isMuted ? 'true' : 'false',
  }
}

/** Returns whether a row should allow pointer and keyboard selection. */
export function canSelectRow(disabled?: boolean): boolean {
  return disabled !== true
}

/** Returns whether the row action cluster should render. */
export function hasRowActions({ onRemove, onDuplicate, onMove }: RowActionsInput): boolean {
  return onRemove !== undefined || onDuplicate !== undefined || onMove !== undefined
}

/** Returns whether the move-up button should be enabled for a row index. */
export function canMoveRowUp(index: number): boolean {
  return index > 0
}

/** Returns whether the move-down button should be enabled for a row index. */
export function canMoveRowDown(index: number, totalItems: number): boolean {
  return index < totalItems - 1
}
