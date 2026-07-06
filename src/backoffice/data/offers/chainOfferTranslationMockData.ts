/**
 * Chain Offer Translation Mock Data
 *
 * Flatten chain offer template + map items into translatable entries.
 * Field source: docs/prd/monetisation/localization/tables/offer_chain_offer_chain_template.md
 *               docs/prd/monetisation/localization/tables/offer_chain_offer_chain_map_item.md
 */

import type { ChainOfferTemplateDetail, ChainOfferMapItem } from '@/backoffice/data/offers/offerChainTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Translatable Field Definitions — offer_chain_offer_chain_template
// ============================================================================

const TEMPLATE_TEXT_FIELDS: Array<{ field: keyof ChainOfferTemplateDetail; label: string }> = [
  { field: 'displayName', label: 'Display Name' },
  { field: 'displayNameShort', label: 'Display Name (Short)' },
  { field: 'displayTagline', label: 'Tagline' },
  { field: 'displayDescription', label: 'Description' },
  { field: 'displayDescriptionShort', label: 'Description (Short)' },
]

const TEMPLATE_URL_FIELDS: Array<{ field: keyof ChainOfferTemplateDetail; label: string }> = [
  { field: 'iconSmall', label: 'Icon (Small)' },
  { field: 'iconLarge', label: 'Icon (Large)' },
  { field: 'iconInbox', label: 'Icon (Inbox)' },
  { field: 'arrowImgUrl', label: 'Arrow Image' },
  { field: 'termUrl', label: 'Terms URL' },
  { field: 'figmaBackgroundImage', label: 'Figma Background Image' },
]

// Figma header images at template level (figma_header_image_active, _success, _fail)
const TEMPLATE_FIGMA_HEADER_FIELDS: Array<{
  field: keyof NonNullable<ChainOfferTemplateDetail['figmaThemeImages']>
  label: string
}> = [
  { field: 'headerActiveImageUrl', label: 'Figma Header (Active)' },
  { field: 'headerSuccessImageUrl', label: 'Figma Header (Success)' },
  { field: 'headerFailImageUrl', label: 'Figma Header (Fail)' },
]

// ============================================================================
// Translatable Field Definitions — offer_chain_offer_chain_map_item
// ============================================================================

const MAP_ITEM_TEXT_FIELDS: Array<{ field: keyof ChainOfferMapItem; label: string }> = [
  { field: 'displayTagline', label: 'Tagline' },
  { field: 'displayDescription', label: 'Description' },
  { field: 'displayTitle', label: 'Title' },
]

const MAP_ITEM_URL_FIELDS: Array<{ field: keyof ChainOfferMapItem; label: string }> = [
  { field: 'largeOpenIconUrl', label: 'Icon Large Open' },
  { field: 'smallDoneIconUrl', label: 'Icon Small Done' },
  { field: 'largeDoneIconUrl', label: 'Icon Large Done' },
  { field: 'smallOpenIconUrl', label: 'Icon Small Open' },
  { field: 'backgroundImageUrl', label: 'Background Image' },
]

// button_images JSON sub-fields
const BUTTON_IMAGES_FIELDS: Array<{
  field: keyof NonNullable<ChainOfferMapItem['figmaButtonIcons']>
  label: string
}> = [
  { field: 'defaultIconUrl', label: 'Button (Default)' },
  { field: 'hoverIconUrl', label: 'Button (Hover)' },
  { field: 'activeIconUrl', label: 'Button (Active)' },
  { field: 'disabledIconUrl', label: 'Button (Disabled)' },
  { field: 'claimedIconUrl', label: 'Button (Claimed)' },
]

// images JSON sub-fields
const OFFER_IMAGES_FIELDS: Array<{
  field: keyof NonNullable<ChainOfferMapItem['figmaOfferImages']>
  label: string
}> = [
  { field: 'lockedImageUrl', label: 'Image (Locked)' },
  { field: 'unlockedImageUrl', label: 'Image (Unlocked)' },
  { field: 'claimedImageUrl', label: 'Image (Claimed)' },
]

// ============================================================================
// Flatten: ChainOfferTemplateDetail → TranslationEntry[]
// ============================================================================

function createTranslationEntry(key: string, label: string, sourceValue: string, isUrl: boolean): TranslationEntry {
  return { key, label, sourceValue, isUrl }
}

function getTemplateFieldEntries(
  detail: ChainOfferTemplateDetail,
  fields: Array<{ field: keyof ChainOfferTemplateDetail; label: string }>,
  isUrl: boolean,
): TranslationEntry[] {
  return fields.map(({ field, label }) => {
    const value = detail[field]
    return createTranslationEntry(
      `template.${field}`,
      `Template — ${label}`,
      typeof value === 'string' ? value : '',
      isUrl,
    )
  })
}

function getMapTypeTranslationEntries(detail: ChainOfferTemplateDetail): TranslationEntry[] {
  const entries: TranslationEntry[] = []

  if (detail.mapListHeader) {
    entries.push(
      createTranslationEntry(
        'template.mapTypeParams.mapListHeader',
        'Template — Map List Header Image',
        detail.mapListHeader,
        true,
      ),
    )
  }

  for (const [index, value] of (detail.mapListItemBackgrounds ?? []).entries()) {
    entries.push(
      createTranslationEntry(
        `template.mapTypeParams.mapListItemBackground[${String(index)}]`,
        `Template — Map List Item Background [${String(index)}]`,
        value,
        true,
      ),
    )
  }

  return entries
}

function getTemplateFigmaTranslationEntries(detail: ChainOfferTemplateDetail): TranslationEntry[] {
  const images = detail.figmaThemeImages
  if (!images) return []

  return TEMPLATE_FIGMA_HEADER_FIELDS.map(({ field, label }) =>
    createTranslationEntry(`template.figma.${field}`, `Template — ${label}`, images[field] ?? '', true),
  )
}

function getMapItemFieldEntries(
  item: ChainOfferMapItem,
  prefix: string,
  itemLabel: string,
  fields: Array<{ field: keyof ChainOfferMapItem; label: string }>,
  isUrl: boolean,
): TranslationEntry[] {
  return fields.map(({ field, label }) => {
    const value = item[field]
    return createTranslationEntry(
      `${prefix}.${field}`,
      `${itemLabel} — ${label}`,
      typeof value === 'string' ? value : '',
      isUrl,
    )
  })
}

function getFigmaOfferImageEntries(item: ChainOfferMapItem, prefix: string, itemLabel: string): TranslationEntry[] {
  if (!item.figmaOfferImages) return []

  return OFFER_IMAGES_FIELDS.map(({ field, label }) =>
    createTranslationEntry(
      `${prefix}.images.${field}`,
      `${itemLabel} — ${label}`,
      item.figmaOfferImages?.[field] ?? '',
      true,
    ),
  )
}

function getFigmaButtonIconEntries(item: ChainOfferMapItem, prefix: string, itemLabel: string): TranslationEntry[] {
  if (!item.figmaButtonIcons) return []

  return BUTTON_IMAGES_FIELDS.map(({ field, label }) =>
    createTranslationEntry(
      `${prefix}.buttonImages.${field}`,
      `${itemLabel} — ${label}`,
      item.figmaButtonIcons?.[field] ?? '',
      true,
    ),
  )
}

function getMapItemTranslationEntries(item: ChainOfferMapItem): TranslationEntry[] {
  const prefix = `item[${item.id}]`
  const itemLabel = `Step ${String(item.position)} (${item.name})`

  return [
    ...getMapItemFieldEntries(item, prefix, itemLabel, MAP_ITEM_TEXT_FIELDS, false),
    ...getMapItemFieldEntries(item, prefix, itemLabel, MAP_ITEM_URL_FIELDS, true),
    ...getFigmaOfferImageEntries(item, prefix, itemLabel),
    ...getFigmaButtonIconEntries(item, prefix, itemLabel),
  ]
}

/**
 * Provides the flatten Chain Offer For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenChainOfferForTranslation(detail: ChainOfferTemplateDetail): TranslationEntry[] {
  return [
    ...getTemplateFieldEntries(detail, TEMPLATE_TEXT_FIELDS, false),
    ...getTemplateFieldEntries(detail, TEMPLATE_URL_FIELDS, true),
    ...getMapTypeTranslationEntries(detail),
    ...getTemplateFigmaTranslationEntries(detail),
    ...detail.items.flatMap(getMapItemTranslationEntries),
  ]
}

// ============================================================================
// Translation Storage
// ============================================================================

const translations = createTranslationAccessors<number>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation

// ============================================================================
// Pre-populated Demo Translations (Welcome Journey — template ID 1)
// ============================================================================

saveTranslation(1, 'de', {
  'template.displayName': 'Willkommensreise',
  'template.displayNameShort': 'Willkommen',
  'template.displayTagline': 'Starte dein Abenteuer!',
  'template.displayDescription': 'Schließe 5 Schritte ab, um tolle Belohnungen freizuschalten',
  'template.displayDescriptionShort': 'Belohnungen freischalten',
})

saveTranslation(
  1,
  'de',
  {
    'template.displayName': 'Willkommenspfad',
    'template.displayNameShort': 'Willkommen',
    'template.displayTagline': 'Starte dein Abenteuer!',
    'template.displayDescription': 'Schließe 5 Schritte ab, um tolle Belohnungen freizuschalten',
    'template.displayDescriptionShort': 'Belohnungen freischalten',
  },
  'submit',
  'template.displayName',
)

saveTranslation(1, 'fr', {
  'template.displayName': 'Voyage de Bienvenue',
  'template.displayNameShort': 'Bienvenue',
  'template.displayTagline': "Commencez l'aventure !",
  'template.displayDescription': 'Complétez 5 étapes pour débloquer des récompenses incroyables',
  'template.displayDescriptionShort': 'Débloquer des récompenses',
})

saveTranslation(1, 'fi', {
  'template.displayName': 'Tervetuliaismatka',
  'template.displayNameShort': 'Tervetuloa',
  'template.displayTagline': 'Aloita seikkailusi!',
  'template.displayDescription': 'Suorita 5 vaihetta avataksesi upeat palkinnot',
  'template.displayDescriptionShort': 'Avaa palkintoja',
})

saveTranslation(1, 'tlh', {
  'template.displayName': "yI'el lengmey",
  'template.displayNameShort': "yI'el",
  'template.displayTagline': "Do' yIchargh!",
  'template.displayDescription': "vagh mIw Data' 'ej pagh Suq",
  'template.displayDescriptionShort': 'pagh Suq',
})
