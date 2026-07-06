import type { StateCreator } from 'zustand'

export interface GroupedNavigationState<TGroup extends string, TView extends string> {
  /** Currently expanded sidebar groups. */
  expandedGroups: Set<TGroup>
  /** Currently active view. */
  activeView: TView | null
  /** Toggle a group's expanded state. */
  toggleGroup: (group: TGroup) => void
  /** Expand a specific group. */
  expandGroup: (group: TGroup) => void
  /** Set the active view and expand its parent group when one exists. */
  setActiveView: (view: TView) => void
}

interface GroupedNavigationStoreConfig<TGroup extends string, TView extends string> {
  defaultExpandedGroups: readonly TGroup[]
  defaultView: TView
  viewToGroup: Partial<Record<TView, TGroup>>
}

/**
 * Creates the common Backoffice grouped-sidebar navigation store state.
 *
 * @param config - Default view/group state plus view-to-parent-group lookup.
 * @returns Zustand state creator for grouped sidebar navigation stores.
 */
export function createGroupedNavigationStore<TGroup extends string, TView extends string>(
  config: GroupedNavigationStoreConfig<TGroup, TView>,
): StateCreator<GroupedNavigationState<TGroup, TView>> {
  return (set) => ({
    expandedGroups: new Set<TGroup>(config.defaultExpandedGroups),
    activeView: config.defaultView,

    toggleGroup: (group) => {
      set((state) => {
        const nextExpandedGroups = new Set(state.expandedGroups)
        if (nextExpandedGroups.has(group)) {
          nextExpandedGroups.delete(group)
        } else {
          nextExpandedGroups.add(group)
        }
        return { expandedGroups: nextExpandedGroups }
      })
    },

    expandGroup: (group) => {
      set((state) => {
        const nextExpandedGroups = new Set(state.expandedGroups)
        nextExpandedGroups.add(group)
        return { expandedGroups: nextExpandedGroups }
      })
    },

    setActiveView: (view) => {
      set(() => {
        const parentGroup = config.viewToGroup[view]
        return {
          activeView: view,
          expandedGroups: new Set<TGroup>(parentGroup === undefined ? [] : [parentGroup]),
        }
      })
    },
  })
}
