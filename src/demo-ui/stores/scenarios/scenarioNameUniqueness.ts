/**
 * Reserves a unique scenario name from a preferred name and numbered fallback rule.
 *
 * @param preferredName - Name to use when it is not already taken.
 * @param existingNames - Mutable set of names already in use.
 * @param createFallbackName - Creates fallback candidates after the preferred name collides.
 * @param firstFallbackIndex - First index passed to `createFallbackName`.
 * @returns Unique name that has also been added to `existingNames`.
 */
export function reserveUniqueScenarioName(
  preferredName: string,
  existingNames: Set<string>,
  createFallbackName: (index: number) => string,
  firstFallbackIndex = 2,
): string {
  if (!existingNames.has(preferredName)) {
    existingNames.add(preferredName)
    return preferredName
  }

  let index = firstFallbackIndex
  let candidate = createFallbackName(index)
  while (existingNames.has(candidate)) {
    index += 1
    candidate = createFallbackName(index)
  }

  existingNames.add(candidate)
  return candidate
}
