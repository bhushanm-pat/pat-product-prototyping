import { beforeEach, describe, expect, it } from 'vitest'

import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'

describe('useScenarioStore scenario names', () => {
  beforeEach(() => {
    localStorage.clear()
    useScenarioStore.getState().clearAll()
  })

  it('keeps repeated save names distinct', () => {
    const { saveScenario } = useScenarioStore.getState()

    saveScenario('Morning Review')
    saveScenario('Morning Review')
    saveScenario('Morning Review')

    expect(useScenarioStore.getState().scenarios.map((scenario) => scenario.name)).toEqual([
      'Morning Review',
      'Morning Review (2)',
      'Morning Review (3)',
    ])
  })

  it('keeps renamed scenario names distinct', () => {
    const { saveScenario, renameScenario } = useScenarioStore.getState()
    saveScenario('Launch Review')
    const secondId = saveScenario('Checkout Review')

    const result = renameScenario(secondId, 'Launch Review')

    expect(result).toBe(true)
    expect(useScenarioStore.getState().scenarios.map((scenario) => scenario.name)).toEqual([
      'Launch Review',
      'Launch Review (2)',
    ])
  })

  it('deconflicts explicit duplicate names', () => {
    const { saveScenario, duplicateScenario } = useScenarioStore.getState()
    const originalId = saveScenario('Original')
    saveScenario('Manual Copy')

    duplicateScenario(originalId, 'Manual Copy')

    expect(useScenarioStore.getState().scenarios.map((scenario) => scenario.name)).toEqual([
      'Original',
      'Manual Copy',
      'Manual Copy (2)',
    ])
  })
})
