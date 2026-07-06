import type { TabDefinition } from './Tabs'

/** Input for the standard validation-aware editor tabs. */
export interface BuildErrorTabDefinitionsInput<Id extends string> {
  ids: readonly Id[]
  labels: Readonly<Record<Id, string>>
  errors: Readonly<Record<Id, number>>
  showErrors: boolean
}

/** Build tab definitions with matching error dots and numeric badges. */
export function buildErrorTabDefinitions<Id extends string>(
  input: BuildErrorTabDefinitionsInput<Id>,
): readonly TabDefinition<Id>[] {
  const { ids, labels, errors, showErrors } = input
  return ids.map((id) => {
    const count = errors[id]
    const hasError = showErrors && count > 0
    return {
      id,
      label: labels[id],
      hasError,
      badgeCount: hasError ? count : undefined,
    }
  })
}
