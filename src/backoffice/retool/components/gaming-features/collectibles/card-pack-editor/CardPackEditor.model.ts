import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { CardPackConfig, StarProbabilities } from '@/shared/gamification/cardCollections'

export interface CardPackErrors {
  code?: string
  displayName?: string
  owner?: string
  collectionCode?: string
  image?: string
  cardCount?: string
  probabilities?: string
}

/** Return total star probability mass across all rarity buckets. */
export function probabilityTotal(probabilities: StarProbabilities): number {
  return probabilities.star1 + probabilities.star2 + probabilities.star3 + probabilities.star4 + probabilities.star5
}

/** Validate editor state for required card-pack fields and probability totals. */
export function validateCardPack(pack: CardPackConfig): CardPackErrors {
  const errors: CardPackErrors = {}
  if (pack.code.trim().length === 0) errors.code = 'Code is required.'
  if (pack.displayName.trim().length === 0) errors.displayName = 'Name is required.'
  if (pack.owner.trim().length === 0) errors.owner = 'Owner is required.'
  if (pack.collectionCode.trim().length === 0) errors.collectionCode = 'Collection code is required.'
  if (pack.image.trim().length === 0) errors.image = 'Pack image is required.'
  if (pack.cardCount <= 0) errors.cardCount = 'Card count must be greater than zero.'
  if (Math.abs(probabilityTotal(pack.probabilities) - 1) > 0.001) {
    errors.probabilities = 'Star probabilities must add up to 1.0.'
  }
  return errors
}

/** Return true when any card-pack validation issue is present. */
export function hasCardPackErrors(errors: CardPackErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Convert card-pack validation errors into EditorChrome checklist issues. */
export function buildCardPackIssues(errors: CardPackErrors): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (errors.code !== undefined) issues.push({ id: 'code', message: errors.code, targetTestId: 'card-pack-code' })
  if (errors.displayName !== undefined) {
    issues.push({ id: 'displayName', message: errors.displayName, targetTestId: 'card-pack-name' })
  }
  if (errors.owner !== undefined) issues.push({ id: 'owner', message: errors.owner, targetTestId: 'card-pack-owner' })
  if (errors.collectionCode !== undefined) {
    issues.push({ id: 'collectionCode', message: errors.collectionCode, targetTestId: 'card-pack-collection-code' })
  }
  if (errors.image !== undefined) issues.push({ id: 'image', message: errors.image, targetTestId: 'card-pack-image' })
  if (errors.cardCount !== undefined) {
    issues.push({ id: 'cardCount', message: errors.cardCount, targetTestId: 'card-pack-card-count' })
  }
  if (errors.probabilities !== undefined) {
    issues.push({ id: 'probabilities', message: errors.probabilities, targetTestId: 'card-pack-probability-star1' })
  }
  return issues
}
