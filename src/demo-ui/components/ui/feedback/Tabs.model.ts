import { slugify } from '@/demo-ui/lib/slugify'

interface TabIdentity {
  id: string
}

/**
 * Resolves the controlled tab value to a renderable tab id.
 *
 * @param tabs - Available tab definitions.
 * @param value - Controlled active tab id.
 * @returns The controlled value when present, the first tab id as fallback, or `undefined` for an empty list.
 */
export function getActiveTabValue(tabs: readonly TabIdentity[], value: string): string | undefined {
  return tabs.some((tab) => tab.id === value) ? value : tabs[0]?.id
}

/**
 * Computes the target tab index for roving keyboard navigation.
 *
 * @param index - Current tab index.
 * @param key - Keyboard event key.
 * @param tabCount - Number of tabs in the list.
 * @returns The in-bounds target index, or `undefined` when the key does not navigate tabs.
 */
export function getTabKeyboardTargetIndex(index: number, key: string, tabCount: number): number | undefined {
  if (tabCount <= 0) return undefined

  let targetIndex: number
  switch (key) {
    case 'ArrowLeft':
      targetIndex = index === 0 ? tabCount - 1 : index - 1
      break
    case 'ArrowRight':
      targetIndex = index === tabCount - 1 ? 0 : index + 1
      break
    case 'Home':
      targetIndex = 0
      break
    case 'End':
      targetIndex = tabCount - 1
      break
    default:
      return undefined
  }

  return targetIndex >= 0 && targetIndex < tabCount ? targetIndex : undefined
}

/**
 * Builds the DOM id for a tab button.
 *
 * @param instanceId - React-generated component instance id.
 * @param tabId - Tab definition id.
 * @returns Stable slugged tab button id.
 */
export function tabsTabId(instanceId: string, tabId: string): string {
  return `tabs-${slugify(instanceId, 'tabs')}-${slugify(tabId, 'tabs')}-tab`
}

/**
 * Builds the DOM id for a tab panel.
 *
 * @param instanceId - React-generated component instance id.
 * @param tabId - Tab definition id.
 * @returns Stable slugged tab panel id.
 */
export function tabsPanelId(instanceId: string, tabId: string): string {
  return `tabs-${slugify(instanceId, 'tabs')}-${slugify(tabId, 'tabs')}-panel`
}

/**
 * Adds an active tab id to the mounted keep-alive set.
 *
 * @param previous - Previously mounted tab ids.
 * @param activeValue - Current active tab id.
 * @returns The original set when unchanged, otherwise a copied set with `activeValue` mounted.
 */
export function addMountedTab(previous: Set<string>, activeValue: string | undefined): Set<string> {
  if (activeValue === undefined || previous.has(activeValue)) return previous

  const next = new Set(previous)
  next.add(activeValue)
  return next
}
