import type { Scenario } from '@/demo-ui/types/scenario'

/** Orders scenario rows for quick demo recovery without mutating the persisted store order. */
export function getVisibleScenarioRows(scenarios: Scenario[], activeScenarioId: string | null): Scenario[] {
  const activeScenario = scenarios.find((scenario) => scenario.id === activeScenarioId)
  const recentScenarios = [...scenarios].reverse().filter((scenario) => scenario.id !== activeScenarioId)
  return activeScenario === undefined ? recentScenarios : [activeScenario, ...recentScenarios]
}
