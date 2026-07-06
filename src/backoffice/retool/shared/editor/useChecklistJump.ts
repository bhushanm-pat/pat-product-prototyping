import { useCallback } from 'react'

/**
 * Returns a stable callback that, given a `data-testid`, scrolls the
 * matching element into view and focuses it. No-op when the testid is
 * empty or no element matches. Powers the "click an issue → jump to
 * the field" affordance in editor footer checklists.
 */
export function useChecklistJump(): (testid: string) => void {
  return useCallback((testid: string) => {
    if (testid.length === 0) return
    const el = document.querySelector(`[data-testid="${testid}"]`)
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el.focus({ preventScroll: true })
      if (el.getAttribute('role') === 'tab') el.click()
    }
  }, [])
}
