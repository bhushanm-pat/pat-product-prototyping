import { SCENARIO_SCHEMA_VERSION, type ImportResult, type Scenario } from '@/demo-ui/types/scenario'
import { logger } from '@/shared/logger'

import { createUniqueScenarioId } from './scenarioIds'
import { reserveUniqueScenarioName } from './scenarioNameUniqueness'
import { normalizeStoreSnapshot } from './scenarioSnapshots'
import { isRecord } from './scenarioSnapshotGuards'
import { isValidScenario } from './scenarioValidation'

interface ScenarioImportRead {
  result: ImportResult
  scenarios: Scenario[]
}

function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  let appended = false
  try {
    document.body.appendChild(link)
    appended = true
    link.click()
  } finally {
    if (appended) {
      document.body.removeChild(link)
    }
    URL.revokeObjectURL(url)
  }
}

/** Downloads all saved scenarios as a shareable JSON file. */
export function exportScenariosToFile(scenarios: readonly Scenario[]): void {
  if (scenarios.length === 0) {
    logger.warn('No scenarios to export')
    return
  }
  const normalizedScenarios = scenarios.map((scenario) => ({
    ...scenario,
    snapshot: normalizeStoreSnapshot(scenario.snapshot),
  }))

  downloadJsonFile(`playfame-scenarios-${new Date().toISOString().split('T')[0] ?? ''}.json`, {
    version: SCENARIO_SCHEMA_VERSION,
    exportedAt: Date.now(),
    scenarios: normalizedScenarios,
  })
}

function getImportItems(data: unknown, result: ImportResult): unknown[] | null {
  if (Array.isArray(data)) return data as unknown[]

  if (!isRecord(data)) {
    result.errors.push('Invalid JSON structure')
    return null
  }

  if (Array.isArray(data.scenarios)) return data.scenarios as unknown[]

  result.errors.push('No scenarios array found in file')
  return null
}

function resolveImportedScenario(item: Scenario, existingIds: Set<string>): Scenario {
  const newId = existingIds.has(item.id) ? createUniqueScenarioId(existingIds) : item.id
  existingIds.add(newId)

  return {
    ...item,
    id: newId,
    updatedAt: Date.now(),
  }
}

function createUniqueImportedScenarioName(name: string, existingNames: Set<string>): string {
  return reserveUniqueScenarioName(
    name,
    existingNames,
    (index) => (index === 1 ? `${name} (Imported)` : `${name} (Imported ${String(index)})`),
    1,
  )
}

function collectValidImports(
  items: unknown[],
  existingIds: Set<string>,
  existingNames: Set<string>,
  result: ImportResult,
): Scenario[] {
  const validScenarios: Scenario[] = []

  for (const item of items) {
    if (!isValidScenario(item)) {
      result.errors.push('Invalid scenario format skipped')
      continue
    }

    const resolvedScenario = resolveImportedScenario(item, existingIds)
    validScenarios.push({
      ...resolvedScenario,
      name: createUniqueImportedScenarioName(resolvedScenario.name, existingNames),
      snapshot: normalizeStoreSnapshot(resolvedScenario.snapshot),
    })
    result.imported++
  }

  return validScenarios
}

/** Reads a JSON scenario import file and returns append-ready scenarios. */
export async function readScenarioImportFile(
  file: File,
  getExistingScenarios: () => readonly Scenario[],
): Promise<ScenarioImportRead> {
  const result: ImportResult = { imported: 0, errors: [] }

  try {
    const data = JSON.parse(await file.text()) as unknown
    const items = getImportItems(data, result)
    if (!items) return { result, scenarios: [] }

    const existingIds = new Set(getExistingScenarios().map((scenario) => scenario.id))
    const existingNames = new Set(getExistingScenarios().map((scenario) => scenario.name))
    return { result, scenarios: collectValidImports(items, existingIds, existingNames, result) }
  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : 'Failed to parse file')
  }

  return { result, scenarios: [] }
}
