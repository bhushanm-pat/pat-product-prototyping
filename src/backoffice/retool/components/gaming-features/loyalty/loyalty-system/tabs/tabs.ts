/** IDs for each tab — matches the `data-testid` suffixes. */
export type LoyaltyTabId = 'general' | 'placements' | 'levels' | 'events' | 'encouragements'

/** One tab in the loyalty-system editor. */
export interface LoyaltyTab {
  id: LoyaltyTabId
  label: string
}

/**
 * Ordered list of tabs the editor renders. Mirrors prod LoyaltyFormsContainer.rsx
 * viewKeys (General, Placements, Levels, Events, Encouragements). The Events
 * tab hosts the GC and SC RTP tables in prod, so no separate RTPs tab exists.
 */
export const LOYALTY_TABS: readonly LoyaltyTab[] = [
  { id: 'general', label: 'General' },
  { id: 'placements', label: 'Placements' },
  { id: 'levels', label: 'Levels' },
  { id: 'events', label: 'Events' },
  { id: 'encouragements', label: 'Encouragements' },
]
