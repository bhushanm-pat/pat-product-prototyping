import { createTimestampId } from '@/shared/utils/ids'

/** Creates collision-resistant IDs for saved demo scenarios. */
export function createScenarioId(): string {
  return createTimestampId('scenario')
}

/** Creates a scenario ID that is unique against the provided scenario IDs. */
export function createUniqueScenarioId(existingIds: ReadonlySet<string>): string {
  const generatedId = createScenarioId()
  if (!existingIds.has(generatedId)) return generatedId

  let suffix = 2
  let candidateId = `${generatedId}-${String(suffix)}`
  while (existingIds.has(candidateId)) {
    suffix += 1
    candidateId = `${generatedId}-${String(suffix)}`
  }

  return candidateId
}
