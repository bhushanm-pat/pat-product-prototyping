export interface FilterableSidebarItem {
  label: string
}

export interface FilterableSidebarSection<TItem extends FilterableSidebarItem = FilterableSidebarItem> {
  items: readonly TItem[]
  label?: string
}

/**
 * Normalizes sidebar search input for case-insensitive registry filtering.
 */
export function normalizeSidebarSearchQuery(query: string): string {
  return query.trim().toLowerCase()
}

/**
 * Filters grouped or standalone sidebar sections by section label or item label.
 */
export function filterSidebarSections<TSection extends FilterableSidebarSection>(
  sections: readonly TSection[],
  query: string,
): TSection[] {
  const normalizedQuery = normalizeSidebarSearchQuery(query)
  if (normalizedQuery.length === 0) return [...sections]

  return sections.flatMap((section) => {
    const sectionMatches = section.label?.toLowerCase().includes(normalizedQuery) ?? false
    const items = sectionMatches
      ? section.items
      : section.items.filter((item) => item.label.toLowerCase().includes(normalizedQuery))

    return items.length > 0 ? [{ ...section, items }] : []
  })
}
