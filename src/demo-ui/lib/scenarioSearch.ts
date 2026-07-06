import { createScenarioDisplayDescription } from '@/demo-ui/lib/scenarioNames'
import type { Scenario } from '@/demo-ui/types/scenario'

/** Checks whether a saved setup matches a search term across name, notes, and compact setup context. */
export function scenarioMatchesSearch(scenario: Scenario, isActive: boolean, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length === 0) return true

  const setupDescription = createScenarioDisplayDescription({ isActive, scenario })
  return `${scenario.name} ${setupDescription}`.toLowerCase().includes(normalizedQuery)
}
