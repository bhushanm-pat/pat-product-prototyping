export type BOCategory = 'gaming-features' | 'account' | 'payment'

export interface BOCategoryDefinition {
  description: string
  headerLabel: string
  id: BOCategory
  label: string
  shortLabel?: string
  urlParam: string
}

export interface BOHeaderCategory {
  id: BOCategory
  label: string
  shortLabel?: string
}

export const BO_CATEGORY_DEFINITIONS = [
  {
    description: 'Templates, instances, themes, and feature operations.',
    headerLabel: 'Gaming Features',
    id: 'gaming-features',
    label: 'Gaming features',
    shortLabel: 'Gaming',
    urlParam: 'gaming',
  },
  {
    description: 'Account profile, wallet, rewards, and safety views.',
    headerLabel: 'Account',
    id: 'account',
    label: 'Account',
    urlParam: 'account',
  },
  {
    description: 'Payments and transaction review surfaces.',
    headerLabel: 'Payment',
    id: 'payment',
    label: 'Payment',
    urlParam: 'payment',
  },
] as const satisfies readonly BOCategoryDefinition[]

type BOCategoryRegistryDefinition = BOCategoryDefinition & (typeof BO_CATEGORY_DEFINITIONS)[number]

/**
 * Compact share URL param for a Backoffice shell category.
 */
export type BackofficeCategoryUrlParam = (typeof BO_CATEGORY_DEFINITIONS)[number]['urlParam']

/**
 * Backoffice category URL params derived from the category registry.
 */
export const BO_CATEGORY_URL_PARAMS = BO_CATEGORY_DEFINITIONS.map(
  (category) => category.urlParam,
) as readonly BackofficeCategoryUrlParam[]

export type BackofficeAreaOption = Pick<BOCategoryDefinition, 'description' | 'label'> & {
  urlParam: BackofficeCategoryUrlParam
  value: BOCategory
}

export const DEFAULT_BO_CATEGORY = 'account' satisfies BOCategory

export const BO_CATEGORY_IDS = BO_CATEGORY_DEFINITIONS.map((category) => category.id) as readonly BOCategory[]
const BO_HEADER_CATEGORY_IDS = ['account', 'payment', 'gaming-features'] as const satisfies readonly BOCategory[]

export const BO_HEADER_CATEGORIES: readonly BOHeaderCategory[] = BO_HEADER_CATEGORY_IDS.map((category) => {
  const definition = getBOCategoryDefinition(category)
  const headerCategory = {
    id: definition.id,
    label: definition.headerLabel,
  }

  return definition.shortLabel === undefined
    ? headerCategory
    : {
        ...headerCategory,
        shortLabel: definition.shortLabel,
      }
})

export const BACKOFFICE_AREA_OPTIONS: readonly BackofficeAreaOption[] = BO_CATEGORY_DEFINITIONS.map(
  ({ description, id, label, urlParam }) => ({
    description,
    label,
    urlParam,
    value: id,
  }),
)

/**
 * Checks whether a value is a valid Backoffice shell category.
 *
 * @param value - Candidate value to validate.
 * @returns Whether the value is a registered Backoffice category.
 */
export function isBOCategory(value: unknown): value is BOCategory {
  return typeof value === 'string' && BO_CATEGORY_IDS.includes(value as BOCategory)
}

/**
 * Returns the compact share URL parameter for a Backoffice shell category.
 *
 * @param category - Backoffice shell category.
 * @returns Canonical category URL param.
 */
export function getBackofficeCategoryParam(category: BOCategory): BackofficeCategoryUrlParam {
  return getBOCategoryDefinition(category).urlParam
}

function getBOCategoryDefinition(category: BOCategory): BOCategoryRegistryDefinition {
  const definition = BO_CATEGORY_DEFINITIONS.find((candidate) => candidate.id === category)
  if (definition === undefined) {
    throw new Error(`Missing Backoffice category definition for ${category}`)
  }
  return definition
}
