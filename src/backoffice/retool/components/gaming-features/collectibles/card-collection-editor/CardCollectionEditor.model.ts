import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { CardCollectionConfig } from '@/shared/gamification/cardCollections'

export interface CardCollectionErrors {
  code?: string
  name?: string
  owner?: string
  season?: string
  dates?: string
  sets?: string
  perSet: Map<number, CardCollectionSetErrors>
}

export interface CardCollectionSetErrors {
  code?: string
  name?: string
  image?: string
}

/** Validate editor state for required card-collection and set identity fields. */
export function validateCardCollection(collection: CardCollectionConfig): CardCollectionErrors {
  const errors: CardCollectionErrors = { perSet: new Map() }
  if (collection.code.trim().length === 0) errors.code = 'Code is required.'
  if (collection.name.trim().length === 0) errors.name = 'Name is required.'
  if (collection.owner.trim().length === 0) errors.owner = 'Owner is required.'
  if (collection.season <= 0) errors.season = 'Season must be greater than zero.'
  if (collection.startDate.trim().length === 0 || collection.endDate.trim().length === 0) {
    errors.dates = 'Start and end dates are required.'
  }
  if (collection.sets.length === 0) errors.sets = 'At least one set is required.'
  collection.sets.forEach((set, index) => {
    const setErrors: CardCollectionSetErrors = {}
    if (set.code.trim().length === 0) setErrors.code = 'Set code is required.'
    if (set.name.trim().length === 0) setErrors.name = 'Set name is required.'
    if (set.image.trim().length === 0) setErrors.image = 'Set icon is required.'
    if (hasPresentMessages(Object.values(setErrors))) errors.perSet.set(index, setErrors)
  })
  return errors
}

/** Return true when any card-collection validation issue is present. */
export function hasCardCollectionErrors(errors: CardCollectionErrors): boolean {
  return (
    errors.code !== undefined ||
    errors.name !== undefined ||
    errors.owner !== undefined ||
    errors.season !== undefined ||
    errors.dates !== undefined ||
    errors.sets !== undefined ||
    errors.perSet.size > 0
  )
}

/** Convert card-collection validation errors into EditorChrome checklist issues. */
export function buildCardCollectionIssues(errors: CardCollectionErrors): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (errors.code !== undefined) issues.push({ id: 'code', message: errors.code, targetTestId: 'card-collection-code' })
  if (errors.name !== undefined) issues.push({ id: 'name', message: errors.name, targetTestId: 'card-collection-name' })
  if (errors.owner !== undefined)
    issues.push({ id: 'owner', message: errors.owner, targetTestId: 'card-collection-owner' })
  if (errors.season !== undefined)
    issues.push({ id: 'season', message: errors.season, targetTestId: 'card-collection-season' })
  if (errors.dates !== undefined) {
    issues.push({ id: 'dates', message: errors.dates, targetTestId: 'card-collection-start-date' })
  }
  if (errors.sets !== undefined) {
    issues.push({ id: 'sets', message: errors.sets, targetTestId: 'card-collection-add-set' })
  }
  for (const [index, setErrors] of errors.perSet) {
    if (setErrors.code !== undefined) {
      issues.push({
        id: `set-${String(index)}-code`,
        message: setErrors.code,
        targetTestId: `card-collection-set-${String(index)}-code`,
      })
    }
    if (setErrors.name !== undefined) {
      issues.push({
        id: `set-${String(index)}-name`,
        message: setErrors.name,
        targetTestId: `card-collection-set-${String(index)}-name`,
      })
    }
    if (setErrors.image !== undefined) {
      issues.push({
        id: `set-${String(index)}-image`,
        message: setErrors.image,
        targetTestId: `card-collection-set-${String(index)}-image`,
      })
    }
  }
  return issues
}
