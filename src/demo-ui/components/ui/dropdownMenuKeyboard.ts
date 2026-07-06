import type { KeyboardEvent, MouseEvent } from 'react'

export type MenuFocusTarget = 'first' | 'last' | 'next' | 'previous'

export interface DropdownTriggerElementProps {
  'aria-controls'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: 'menu'
  id?: string
  onClick?: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

/** Moves focus among enabled menuitem buttons inside one dropdown surface. */
export function focusMenuItem(root: HTMLElement | null, target: MenuFocusTarget): void {
  if (root === null) return
  const items = Array.from(
    root.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)',
    ),
  )
  if (items.length === 0) return

  if (target === 'first') {
    items[0]?.focus()
    return
  }
  if (target === 'last') {
    items[items.length - 1]?.focus()
    return
  }

  const activeIndex = items.findIndex((item) => item === document.activeElement)
  const nextIndex =
    target === 'next'
      ? activeIndex === -1
        ? 0
        : (activeIndex + 1) % items.length
      : activeIndex === -1
        ? items.length - 1
        : (activeIndex - 1 + items.length) % items.length
  items[nextIndex]?.focus()
}

/** Restores focus to the actual interactive trigger inside the positioning wrapper. */
export function focusTrigger(root: HTMLElement | null): void {
  const trigger = root?.querySelector<HTMLElement>('button, [tabindex]:not([tabindex="-1"])')
  trigger?.focus()
}
